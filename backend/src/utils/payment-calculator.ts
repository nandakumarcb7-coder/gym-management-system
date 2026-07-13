import { Member } from '../members/entities/member.entity';
import { Payment } from '../fees/entities/payment.entity';
import { PLAN_CONFIG } from './plan-config';

export interface MemberFinancials {
  planAmount: number;
  totalPaid: number;
  remainingDue: number;
  status: 'Paid' | 'Partially Paid' | 'Unpaid';
  dueDate: string;
  daysOverdue: number;
  cycleStart: string;
  cycleEnd: string;
  isRegistrationPending?: boolean;
}

export function formatDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateMemberFinancials(member: Member, payments: Payment[], today: Date): MemberFinancials {
  if (member.status === 'Inactive') {
    const registrationFee = member.registrationFee ? Number(member.registrationFee) : 0;
    const regPayments = (payments || []).filter(p => p.type === 'Registration' && p.status === 'Paid');
    const totalPaid = regPayments.reduce((sum, p) => sum + Number(p.amount), 0);
    const remainingDue = Math.max(0, registrationFee - totalPaid);
    const joinDateStr = member.joinDate ? (typeof member.joinDate === 'string' ? member.joinDate : formatDate(new Date(member.joinDate))) : formatDate(today);

    let status: 'Paid' | 'Partially Paid' | 'Unpaid' = 'Unpaid';
    if (remainingDue === 0) {
      status = 'Paid';
    } else if (totalPaid > 0) {
      status = 'Partially Paid';
    }

    const todayStr = formatDate(today);
    let daysOverdue = 0;
    if (joinDateStr < todayStr && remainingDue > 0) {
      const nextDue = new Date(joinDateStr);
      const diffTime = today.getTime() - nextDue.getTime();
      daysOverdue = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
    }

    return {
      planAmount: registrationFee,
      totalPaid,
      remainingDue,
      status,
      dueDate: joinDateStr,
      daysOverdue,
      cycleStart: joinDateStr,
      cycleEnd: joinDateStr,
      isRegistrationPending: remainingDue > 0
    };
  }

  const planKey = member.plan || 'Monthly';
  const config = PLAN_CONFIG[planKey] || PLAN_CONFIG['Monthly'];
  const planAmount = member.monthlyAmount ? Number(member.monthlyAmount) : config.price;
  const durationDays = config.durationDays;

  // Determine effective nextDueDate
  let dueDateStr = member.nextDueDate ? (typeof member.nextDueDate === 'string' ? member.nextDueDate : formatDate(new Date(member.nextDueDate))) : null;
  const joinDateStr = member.joinDate ? (typeof member.joinDate === 'string' ? member.joinDate : formatDate(new Date(member.joinDate))) : null;
  const expiryDateStr = member.expiryDate ? (typeof member.expiryDate === 'string' ? member.expiryDate : formatDate(new Date(member.expiryDate))) : null;

  if (dueDateStr && joinDateStr && expiryDateStr && dueDateStr < expiryDateStr) {
    // If the due date was advanced past join date, it means they paid.
    // Therefore, their due date should align with their plan's expiry date.
    if (dueDateStr > joinDateStr) {
      dueDateStr = expiryDateStr;
    }
  }

  if (!dueDateStr && joinDateStr) {
    const d = new Date(joinDateStr);
    d.setDate(d.getDate() + durationDays);
    dueDateStr = formatDate(d);
  }
  if (!dueDateStr) {
    dueDateStr = formatDate(today);
  }

  // Calculate current cycle start & end
  let cycleStartStr: string;
  let cycleEndStr: string;

  if (dueDateStr && joinDateStr && dueDateStr === joinDateStr) {
    // Unpaid first cycle: billing cycle starts on joinDate and ends on joinDate + durationDays
    cycleStartStr = joinDateStr;
    const d = new Date(joinDateStr);
    d.setDate(d.getDate() + durationDays);
    cycleEndStr = formatDate(d);
  } else {
    // Standard/Paid cycle: billing cycle ends on dueDateStr, starts durationDays before
    const cycleEnd = new Date(dueDateStr);
    const cycleStart = new Date(cycleEnd);
    cycleStart.setDate(cycleStart.getDate() - durationDays);

    cycleStartStr = formatDate(cycleStart);
    cycleEndStr = formatDate(cycleEnd);
  }

  // Filter payments belonging to current billing cycle
  const cyclePayments = (payments || []).filter(p => {
    if (p.status !== 'Paid' && p.status !== 'Partially Paid') return false;
    if (p.type === 'Registration') return false;
    const pNextDueStr = p.nextDueDate ? (typeof p.nextDueDate === 'string' ? p.nextDueDate : formatDate(new Date(p.nextDueDate))) : null;
    return pNextDueStr === dueDateStr;
  });

  const totalPaid = cyclePayments.reduce((sum, p) => sum + Number(p.amount), 0);
  const remainingDue = Math.max(0, planAmount - totalPaid);

  let status: 'Paid' | 'Partially Paid' | 'Unpaid' = 'Unpaid';
  if (remainingDue === 0) {
    status = 'Paid';
  } else if (totalPaid > 0) {
    status = 'Partially Paid';
  }

  const todayStr = formatDate(today);
  let daysOverdue = 0;
  if (dueDateStr < todayStr && remainingDue > 0) {
    const nextDue = new Date(dueDateStr);
    const diffTime = today.getTime() - nextDue.getTime();
    daysOverdue = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
  }

  return {
    planAmount,
    totalPaid,
    remainingDue,
    status,
    dueDate: dueDateStr,
    daysOverdue,
    cycleStart: cycleStartStr,
    cycleEnd: cycleEndStr,
    isRegistrationPending: false
  };
}
