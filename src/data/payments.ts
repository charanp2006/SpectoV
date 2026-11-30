import type { Payment } from '../types/domain'

function localDateOffset(daysAgo: number): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const records: Array<Omit<Payment, 'createdAt'> & { daysAgo: number; time: string }> = [
  { id: 'PAY-8041', customer: 'Aarav Mehta', amount: 2499, currency: 'INR', status: 'Failed', reason: 'Insufficient funds', daysAgo: 0, time: '09:14' },
  { id: 'PAY-8040', customer: 'Diya Nair', amount: 1299, currency: 'INR', status: 'Succeeded', daysAgo: 0, time: '09:08' },
  { id: 'PAY-8039', customer: 'Kabir Shah', amount: 5490, currency: 'INR', status: 'Failed', reason: 'Do not honor', daysAgo: 0, time: '08:52' },
  { id: 'PAY-8038', customer: 'Anaya Rao', amount: 899, currency: 'INR', status: 'Failed', reason: 'Expired card', daysAgo: 0, time: '08:31' },
  { id: 'PAY-8037', customer: 'Ishaan Das', amount: 3200, currency: 'INR', status: 'Pending', daysAgo: 0, time: '08:15' },
  { id: 'PAY-8036', customer: 'Mira Kapoor', amount: 1800, currency: 'INR', status: 'Failed', reason: 'Insufficient funds', daysAgo: 0, time: '07:46' },
  { id: 'PAY-8035', customer: 'Arjun Iyer', amount: 6799, currency: 'INR', status: 'Succeeded', daysAgo: 1, time: '18:22' },
  { id: 'PAY-8034', customer: 'Sara Khan', amount: 2399, currency: 'INR', status: 'Failed', reason: 'Risk check', daysAgo: 1, time: '17:40' },
  { id: 'PAY-8033', customer: 'Rohan Bose', amount: 999, currency: 'INR', status: 'Failed', reason: 'Do not honor', daysAgo: 1, time: '16:05' },
  { id: 'PAY-8032', customer: 'Tara Menon', amount: 4599, currency: 'INR', status: 'Succeeded', daysAgo: 1, time: '14:17' },
  { id: 'PAY-8031', customer: 'Neil Sethi', amount: 1499, currency: 'INR', status: 'Failed', reason: 'Expired card', daysAgo: 2, time: '12:48' },
  { id: 'PAY-8030', customer: 'Zoya Patel', amount: 2890, currency: 'INR', status: 'Pending', daysAgo: 2, time: '11:06' },
]

export function getDemoPayments(): Payment[] {
  return records.map(({ daysAgo, time, ...payment }) => ({
    ...payment,
    createdAt: `${localDateOffset(daysAgo)}T${time}:00`,
  }))
}

export function getTodayDate(): string {
  return localDateOffset(0)
}
