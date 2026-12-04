import type { Payment, PaymentMethod, PaymentStatus, FailureReason } from '../types/domain'
import { localDateOffset, getTodayDate } from '../features/payments/dateRange'

interface PaymentSeed {
  id: string
  customer: string
  amount: number
  status: PaymentStatus
  reason?: FailureReason
  method: PaymentMethod
  daysAgo: number
  time: string
}

const records: PaymentSeed[] = [
  { id: 'PAY-8064', customer: 'Aarav Mehta', amount: 2499, status: 'Failed', reason: 'Insufficient funds', method: 'Card', daysAgo: 0, time: '09:34' },
  { id: 'PAY-8063', customer: 'Diya Nair', amount: 1299, status: 'Succeeded', method: 'UPI', daysAgo: 0, time: '09:22' },
  { id: 'PAY-8062', customer: 'Kabir Shah', amount: 5490, status: 'Failed', reason: 'Do not honor', method: 'Card', daysAgo: 0, time: '09:08' },
  { id: 'PAY-8061', customer: 'Anaya Rao', amount: 899, status: 'Failed', reason: 'Expired card', method: 'Card', daysAgo: 0, time: '08:51' },
  { id: 'PAY-8060', customer: 'Ishaan Das', amount: 3200, status: 'Pending', method: 'Netbanking', daysAgo: 0, time: '08:44' },
  { id: 'PAY-8059', customer: 'Mira Kapoor', amount: 1800, status: 'Failed', reason: 'Insufficient funds', method: 'UPI', daysAgo: 0, time: '08:17' },
  { id: 'PAY-8058', customer: 'Vihaan Reddy', amount: 7199, status: 'Succeeded', method: 'Card', daysAgo: 0, time: '07:58' },
  { id: 'PAY-8057', customer: 'Riya Sen', amount: 1499, status: 'Failed', reason: 'Risk check', method: 'Card', daysAgo: 0, time: '07:36' },
  { id: 'PAY-8056', customer: 'Aryan Bhat', amount: 4299, status: 'Succeeded', method: 'UPI', daysAgo: 0, time: '07:12' },
  { id: 'PAY-8055', customer: 'Arjun Iyer', amount: 6799, status: 'Succeeded', method: 'Card', daysAgo: 1, time: '18:22' },
  { id: 'PAY-8054', customer: 'Sara Khan', amount: 2399, status: 'Failed', reason: 'Risk check', method: 'UPI', daysAgo: 1, time: '17:40' },
  { id: 'PAY-8053', customer: 'Rohan Bose', amount: 999, status: 'Failed', reason: 'Do not honor', method: 'Card', daysAgo: 1, time: '16:05' },
  { id: 'PAY-8052', customer: 'Tara Menon', amount: 4599, status: 'Succeeded', method: 'Netbanking', daysAgo: 1, time: '14:17' },
  { id: 'PAY-8051', customer: 'Neil Sethi', amount: 1499, status: 'Failed', reason: 'Expired card', method: 'Card', daysAgo: 1, time: '12:48' },
  { id: 'PAY-8050', customer: 'Zoya Patel', amount: 2890, status: 'Pending', method: 'UPI', daysAgo: 1, time: '11:06' },
  { id: 'PAY-8049', customer: 'Meera Joshi', amount: 3599, status: 'Failed', reason: 'Authentication failed', method: 'Card', daysAgo: 2, time: '19:02' },
  { id: 'PAY-8048', customer: 'Dev Malhotra', amount: 2100, status: 'Succeeded', method: 'UPI', daysAgo: 2, time: '15:33' },
  { id: 'PAY-8047', customer: 'Naina Gill', amount: 5699, status: 'Failed', reason: 'Limit exceeded', method: 'Card', daysAgo: 2, time: '10:14' },
  { id: 'PAY-8046', customer: 'Omkar Kulkarni', amount: 1299, status: 'Failed', reason: 'Insufficient funds', method: 'UPI', daysAgo: 3, time: '20:11' },
  { id: 'PAY-8045', customer: 'Prisha Roy', amount: 799, status: 'Succeeded', method: 'Card', daysAgo: 3, time: '13:26' },
  { id: 'PAY-8044', customer: 'Aditya Verma', amount: 8999, status: 'Failed', reason: 'Do not honor', method: 'Card', daysAgo: 4, time: '18:48' },
  { id: 'PAY-8043', customer: 'Kavya Menon', amount: 1999, status: 'Pending', method: 'Netbanking', daysAgo: 4, time: '09:54' },
  { id: 'PAY-8042', customer: 'Farhan Ali', amount: 3299, status: 'Failed', reason: 'Expired card', method: 'Card', daysAgo: 5, time: '16:21' },
  { id: 'PAY-8041', customer: 'Leela Krishnan', amount: 2499, status: 'Succeeded', method: 'UPI', daysAgo: 5, time: '08:39' },
  { id: 'PAY-8040', customer: 'Raghav Sinha', amount: 6499, status: 'Failed', reason: 'Risk check', method: 'Card', daysAgo: 7, time: '19:17' },
  { id: 'PAY-8039', customer: 'Saanvi Desai', amount: 1799, status: 'Succeeded', method: 'UPI', daysAgo: 7, time: '11:42' },
  { id: 'PAY-8038', customer: 'Yash Thakur', amount: 4599, status: 'Failed', reason: 'Authentication failed', method: 'Card', daysAgo: 9, time: '17:05' },
  { id: 'PAY-8037', customer: 'Anika Bose', amount: 999, status: 'Pending', method: 'UPI', daysAgo: 9, time: '10:28' },
  { id: 'PAY-8036', customer: 'Dhruv Saxena', amount: 5499, status: 'Failed', reason: 'Limit exceeded', method: 'Card', daysAgo: 12, time: '15:16' },
  { id: 'PAY-8035', customer: 'Pooja Iyer', amount: 2199, status: 'Succeeded', method: 'Netbanking', daysAgo: 12, time: '09:03' },
  { id: 'PAY-8034', customer: 'Kunal Mehra', amount: 3799, status: 'Failed', reason: 'Insufficient funds', method: 'Card', daysAgo: 18, time: '18:33' },
  { id: 'PAY-8033', customer: 'Simran Kaur', amount: 1299, status: 'Succeeded', method: 'UPI', daysAgo: 18, time: '12:19' },
  { id: 'PAY-8032', customer: 'Nikhil Rao', amount: 4899, status: 'Failed', reason: 'Do not honor', method: 'Card', daysAgo: 29, time: '16:44' },
  { id: 'PAY-8031', customer: 'Aisha Siddiqui', amount: 3499, status: 'Succeeded', method: 'UPI', daysAgo: 29, time: '10:57' },
]

export interface DemoDataset {
  payments: Payment[]
  today: string
  generatedAt: string
}

export function getDemoDataset(reference: Date = new Date()): DemoDataset {
  const generatedAt = reference.toISOString()
  const payments = records
    .map(({ daysAgo, time, ...payment }) => ({
      ...payment,
      currency: 'INR' as const,
      createdAt: `${localDateOffset(daysAgo, reference)}T${time}:00`,
    }))
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))

  return {
    payments,
    today: getTodayDate(reference),
    generatedAt,
  }
}

export function getDemoPayments(reference: Date = new Date()): Payment[] {
  return getDemoDataset(reference).payments
}

export function getTodayDateValue(reference: Date = new Date()): string {
  return getTodayDate(reference)
}
