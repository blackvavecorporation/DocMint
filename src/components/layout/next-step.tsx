'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, BookOpen } from 'lucide-react';

const guidance: Record<string,[string,string,string]> = {
  '/templates':['Need a one-off document? Pick an instant template to preview it before checkout.','Instant downloads','/instant'],
  '/templates/new':['Add your company details before creating reusable letterheads.','Company profile','/company'],
  '/templates/[id]':['Compare formats and access options before choosing a template.','Compare plans','/pricing'],
  '/templates/[id]/edit':['Use field names that tell the next writer exactly what to enter.','Template library','/templates'],
  '/instant':['Creating documents regularly? Compare the cost of single downloads with a subscription.','Compare plans','/pricing'],
  '/instant/[slug]':['Check names, dates and totals in the preview before paying.','Other formats','/instant'],
  '/pricing':['Only need one file? Browse the documents available for a single payment.','See eligible templates','/instant'],
  '/login':['Need a document without an account? Use a single download.','Browse instant options','/instant'],
  '/signup':['Check which company and contact details DocMint uses when you create an account.','Privacy policy','/privacy'],
  '/forgot-password':['Use your registration email. If you signed up with Google or Microsoft, try that sign-in option.','Back to sign in','/login'],
  '/reset-password':['Expired link? Request a fresh email and open the newest link.','Get another link','/forgot-password'],
  '/verify-email':['Check your spam folder and make sure you opened the latest verification email.','Get help','/contact'],
  '/contact':['For billing questions, include the transaction reference. Keep passwords and card details private.','Privacy policy','/privacy'],
  '/privacy':['Have a question about account data or deletion?','Contact support','/contact'],
  '/terms':['Find out how DocMint handles your account and document information.','Privacy policy','/privacy'],
  '/dashboard':['Keep company details up to date before preparing your next document.','Review profile','/company'],
  '/settings':['Looking for invoices or plan information?','Manage subscription','/subscription'],
  '/subscription':['Review download options before changing your plan.','Compare plans','/pricing'],
  '/company':['Check your legal business name and address against your registration records.','Browse templates','/templates'],
  '/documents':['Starting a new document? Choose an existing format to save time.','Browse templates','/templates'],
  '/documents/new':['Check the recipient and effective date before saving your first draft.','My documents','/documents'],
  '/documents/[id]/edit':['Review the final layout before sharing a copy with the recipient.','My documents','/documents'],
  '/payslip-designer':['Check the pay period, deductions and net pay against your payroll records.','Company details','/company'],
  '/share/[token]':['For corrections or an expired link, contact the person who shared this document.','DocMint support','/contact'],
  '/admin/dashboard':['Investigate recent account changes in the activity history.','Audit logs','/admin/audit-logs'],
  '/admin/users':['Review account history before changing permissions.','Audit logs','/admin/audit-logs'],
  '/admin/audit-logs':['Match the actor in an event to the appropriate account.','Users','/admin/users'],
  '/admin/revenue':['Compare payment trends with active and expired plans.','Subscriptions','/admin/subscriptions'],
  '/admin/subscriptions':['Check payments before resolving a billing dispute.','Revenue','/admin/revenue'],
  '/admin/coupons':['Check discount dates and eligibility against the current plans.','Pricing','/pricing'],
  '/admin/templates':['Check the public library after changing template visibility.','View library','/templates'],
  '/admin/blog':['Link each document guide to a relevant template.','Template library','/templates'],
  '/admin/settings':['Review activity after making changes to system settings.','Audit logs','/admin/audit-logs'],
  '/admin/tickets':['Verify the account associated with the request before sharing billing details.','Users','/admin/users'],
};

export function NextStep(){
  const path = usePathname();
  const item = guidance[path] ?? guidance[path.replace(/^\/(templates|documents)\/[^/]+/, '/$1/[id]').replace(/^\/instant\/.+/, '/instant/[slug]').replace(/^\/share\/.+/, '/share/[token]')];
  if (!item) return null;
  return <aside className="no-print border-t border-gray-200 bg-blue-50">
    <div className="frame flex flex-wrap items-center gap-3 py-6 text-sm text-gray-700">
      <BookOpen className="text-blue-700" size={19}/>
      <p className="flex-1 min-w-[200px]">{item[0]}</p>
      <Link href={item[2]} className="inline-flex items-center gap-2 font-semibold text-blue-700 hover:underline">{item[1]} <ArrowRight size={16}/></Link>
    </div>
  </aside>;
}
