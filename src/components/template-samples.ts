// Illustrative copy only. The editor and export pipeline use the selected template.
type Sample = {
  format: 'letter' | 'ledger' | 'certificate' | 'brief' | 'resume' | 'campaign';
  heading: string;
  intro: string;
  body: string;
  rows?: string[][];
};
const letter = (heading:string, intro:string, body:string):Sample => ({format:'letter',heading,intro,body});
const ledger = (heading:string, intro:string, rows:string[][], body:string):Sample => ({format:'ledger',heading,intro,body,rows});
const certificate = (heading:string, body:string):Sample => ({format:'certificate',heading,intro:'Anika Rao',body});
const brief = (heading:string,intro:string,body:string):Sample => ({format:'brief',heading,intro,body});
const campaign = (heading:string,intro:string,body:string):Sample => ({format:'campaign',heading,intro,body});

export const samples: Record<string,Sample> = {
  'Professional Offer Letter':letter('Your offer of employment','We are pleased to offer you the role of Product Designer in our Bengaluru studio. Your annual compensation will be ₹9,60,000.','Please confirm your acceptance by 18 June. We look forward to welcoming you on 1 July 2026.'),
  'Experience Letter':letter('Employment confirmation','Anika Rao worked with us as a Visual Designer from 1 April 2023 to 31 May 2026.','Anika developed brand identities, led client presentations and mentored two junior designers. We wish her every success.'),
  'Appointment Letter':letter('Appointment as Design Lead','Your appointment takes effect on 1 July 2026. You will report to the Creative Director at our Bengaluru office.','Your first three months will be a probationary period. Please return a signed copy to confirm the terms of your appointment.'),
  'Relieving Letter':letter('Acceptance of resignation','We accepted your resignation dated 1 May 2026. You were relieved of your duties as Visual Designer at the close of business on 31 May 2026.','Thank you for completing the handover of your projects and returning company equipment. We wish you well in your next role.'),
  'Promotion Letter':letter('Congratulations on your promotion','In recognition of your leadership on the Harbor project, we are pleased to promote you to Senior Designer effective 1 July 2026.','In your new role, you will lead the brand team and oversee client reviews. Your revised compensation is detailed separately.'),
  'Salary Revision Letter':letter('Annual compensation review','Following your performance review, your annual gross salary will increase from ₹8,40,000 to ₹9,24,000 effective 1 July 2026.','The new amount will appear in your July payslip. All other terms of your employment remain unchanged.'),
  'Professional Letterhead':letter('Project correspondence','Thank you for meeting our design team this week. Enclosed is the revised schedule for the launch of the Harbor collection.','Please review the proposed dates and send any changes by Friday so we can confirm the production schedule.'),
  'Cover Letter':letter('Application for Visual Designer','I am applying for the Visual Designer position at Alder Studio. My recent work includes a brand refresh across twelve retail locations.','I would welcome the opportunity to share my portfolio and discuss your upcoming projects. Thank you for considering my application.'),
  'Possession Letter':letter('Handover of apartment B–204','We confirm that possession of apartment B–204 at Cedar Grove, Bengaluru, was transferred to you on 8 June 2026.','Two sets of keys and the maintenance handbook were provided at the joint inspection. Please sign the enclosed handover record.'),
  'Monthly Payslip':ledger('June 2026',['Anika Rao','Design','EMP 042'].join('   /   '),[['Earnings','Days','Amount'],['Basic salary','30','₹40,000'],['Housing allowance','30','₹16,000'],['Provident fund','','−₹4,800'],['Net pay','','₹51,200']],'Payment by bank transfer on 30 June 2026.'),
  'Employee Payslip':ledger('Salary statement','Mira Shah   /   Operations   /   EMP 076',[['Component','Type','Amount'],['Basic pay','Credit','₹32,000'],['Travel','Credit','₹2,000'],['Tax','Debit','−₹200'],['Take home','','₹33,800']],'Pay period  ·  1–30 June 2026'),
  'GST Invoice':ledger('Tax invoice','INV 0248   /   Bill to Harbor & Co.',[['Description','Qty','Amount'],['Design services','1','₹20,000'],['CGST','9%','₹1,800'],['SGST','9%','₹1,800'],['Total due','','₹23,600']],'Please quote INV 0248 with your payment by 22 June.'),
  'Business Quotation':ledger('Estimate Q–106','Brand identity for Harbor & Co.',[['Service','Units','Fee'],['Logo concepts','3','₹15,000'],['Style guide','1','₹8,000'],['Total','','₹23,000']],'Valid for 15 days. Includes two rounds of revisions.'),
  'Property Quotation':ledger('Cedar Grove · B–204','Two bedrooms   /   1,200 sq ft',[['Item','Units','Estimate'],['Apartment','1','₹72,00,000'],['Parking','1','₹3,00,000'],['Subtotal','','₹75,00,000']],'Registration and applicable taxes are excluded.'),
  'Work Order':ledger('Work order  •  0082','Fit-out for the second floor studio',[['Task','Units','Due'],['Install desks','12','14 Jun'],['Fit shelves','8','15 Jun'],['Inspection','1','16 Jun']],'Site supervisor to approve the completed installation.'),
  'Material Requisition Form':ledger('Materials request','Production   /   Batch MR–28',[['Material','Qty','Unit'],['Kraft board','120','Sheets'],['Packing tape','8','Rolls'],['Labels','500','Pieces']],'Deliver to Bay 4 before the morning shift on 12 June.'),
  'Quality Inspection Report':ledger('Inspection record','Production line 02   /   Lot A–14',[['Check','Result','Status'],['Thickness','2 mm','Pass'],['Width','80 mm','Pass'],['Surface','Clear','Pass']],'All 12 inspected units meet the release criteria.'),
  'Internship Certificate':certificate('Certificate of internship','completed a twelve-week design internship with our brand team from March to May 2026.'),
  'Training Completion Certificate':certificate('Certificate of completion','successfully completed 40 hours of training in design systems and accessible interfaces.'),
  'Achievement / Award Certificate':certificate('Award of excellence','is recognised for exceptional creative leadership on the Harbor identity project.'),
  'Bonafide Certificate':certificate('Bonafide certificate','is enrolled in the second year of the Bachelor of Design programme for the academic year 2026–27.'),
  'Medical Certificate':certificate('Medical certificate','attended a consultation on 8 June 2026. A licensed practitioner must complete and sign the original record.'),
  'Non-Disclosure Agreement (NDA)':brief('Confidentiality terms','Alder Studio and Harbor & Co. agree to share project information solely to evaluate a proposed collaboration.','Each party will restrict access to the project team and return confidential materials when discussions end.'),
  'Rental / Lease Agreement':brief('Residential lease','The owner grants the tenant use of apartment B–204 at Cedar Grove for eleven months beginning 1 July 2026.','Rent of ₹24,000 is payable by the fifth of each month. The parties will record the condition of the property at handover.'),
  'Business Proposal':brief('Harbor brand refresh','Develop a consistent visual language across the packaging range and online store.','We will deliver three concepts in week one, refine one direction in week two and supply production files in week three.'),
  'Meeting Minutes':brief('Project review','The design and operations teams approved the new packaging direction and the June production budget.','Mira will circulate artwork by 10 June. Arun will confirm supplier availability before the next review on 14 June.'),
  'Professional Resume (ATS-Friendly)':{format:'resume',heading:'Anika Rao',intro:'Product designer with four years of experience building accessible tools for small businesses.',body:'Led a checkout redesign across three markets. Created a shared library of 42 components for web and mobile.'},
  'Social Media Post (LinkedIn/Instagram)':campaign('Meet the makers','Behind each notebook is a team of six craftspeople. This week we are opening the doors to our Bengaluru workshop.','Join our Saturday studio tour. Reserve your place today.'),
  'Email Campaign Template':campaign('An invitation to our studio','You are invited to a first look at our summer collection. Bring a friend and try our new paper finishes.','Saturday, 20 June  ·  Book your visit'),
  'Product Brochure / Flyer':campaign('The Field notebook','A lay-flat binding, recycled cotton cover and 160 ruled pages. Designed for daily notes and sketches.','Available in three colours  ·  From ₹450'),
};
