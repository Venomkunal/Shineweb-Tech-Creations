import { Router, type Request, type Response } from 'express';
import mongoose, { type Model } from 'mongoose';
import { requireAuth, requireAdmin } from '../middleware/auth';
import Product from '../models/Product';
import Service from '../models/Service';
import Project from '../models/Project';
import Solution from '../models/Solution';
import Blog from '../models/Blog';
import Industry from '../models/Industry';
import Offer from '../models/Offer';
import Partner from '../models/Partner';
import Testimonial from '../models/Testimonial';
import Enquiry from '../models/Enquiry';

const router = Router();
const contentModels: Record<string, Model<any>> = {
  products: Product, services: Service, projects: Project, solutions: Solution,
  blogs: Blog, industries: Industry, offers: Offer, partners: Partner, testimonials: Testimonial,
};
const reserved = new Set(['_id', '__v', 'id', 'createdAt', 'updatedAt']);
const safeError = (error: unknown) => error instanceof Error ? error.message : 'Request failed';

router.use(requireAuth, requireAdmin);

router.get('/overview', async (_req: Request, res: Response) => {
  try {
    const [enquiries, newEnquiries, products, services, projects, solutions, blogs, industries, offers, partners, testimonials] = await Promise.all([
      Enquiry.countDocuments(), Enquiry.countDocuments({ status: 'new' }), Product.countDocuments(), Service.countDocuments(),
      Project.countDocuments(), Solution.countDocuments(), Blog.countDocuments(), Industry.countDocuments(), Offer.countDocuments(),
      Partner.countDocuments(), Testimonial.countDocuments(),
    ]);
    const recentEnquiries = await Enquiry.find().sort({ createdAt: -1 }).limit(8).lean();
    res.json({ success: true, data: { counts: { enquiries, newEnquiries, products, services, projects, solutions, blogs, industries, offers, partners, testimonials }, recentEnquiries } });
  } catch (error) { res.status(500).json({ success: false, message: safeError(error) }); }
});


router.get('/enquiries', async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const status = String(req.query.status || '');
    const filter: Record<string, unknown> = {};
    if (['new', 'contacted', 'qualified', 'won', 'lost'].includes(status)) filter.status = status;
    const [items, total] = await Promise.all([Enquiry.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), Enquiry.countDocuments(filter)]);
    res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { res.status(400).json({ success: false, message: safeError(error) }); }
});

router.post('/enquiries', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, company, service, subject, message, budget, timeline, source, status, adminNotes } = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2 || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email) || typeof message !== 'string' || message.trim().length < 10) {
      res.status(400).json({ success: false, message: 'Name, valid email and a message of at least 10 characters are required.' }); return;
    }
    const item = await Enquiry.create({ name, email, phone, company, service, subject, message, budget, timeline, source, status, adminNotes });
    res.status(201).json({ success: true, data: item });
  } catch (error) { res.status(400).json({ success: false, message: safeError(error) }); }
});

router.patch('/enquiries/:id', async (req: Request, res: Response) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) { res.status(400).json({ success: false, message: 'Invalid enquiry ID' }); return; }
    const allowed = ['name', 'email', 'phone', 'company', 'service', 'subject', 'message', 'budget', 'timeline', 'source', 'status', 'adminNotes'];
    const payload = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => allowed.includes(key)));
    if (!Object.keys(payload).length) { res.status(400).json({ success: false, message: 'No editable fields provided' }); return; }
    const item = await Enquiry.findByIdAndUpdate(req.params.id, { $set: payload }, { new: true, runValidators: true });
    if (!item) { res.status(404).json({ success: false, message: 'Enquiry not found' }); return; }
    res.json({ success: true, data: item });
  } catch (error) { res.status(400).json({ success: false, message: safeError(error) }); }
});

router.delete('/enquiries/:id', async (req: Request, res: Response) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) { res.status(400).json({ success: false, message: 'Invalid enquiry ID' }); return; }
    const item = await Enquiry.findByIdAndDelete(req.params.id);
    if (!item) { res.status(404).json({ success: false, message: 'Enquiry not found' }); return; }
    res.json({ success: true, message: 'Enquiry deleted successfully' });
  } catch (error) { res.status(400).json({ success: false, message: safeError(error) }); }
});

router.get('/content/:resource', async (req: Request, res: Response) => {
  try {
    const Model = contentModels[req.params.resource];
    if (!Model) { res.status(404).json({ success: false, message: 'Unknown content module' }); return; }
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const search = String(req.query.search || '').trim().slice(0, 100);
    const filter: Record<string, unknown> = {};
    if (search) {
      const fields = Object.entries(Model.schema.paths).filter(([key, path]) => !key.includes('.') && (path as any).instance === 'String').map(([key]) => key);
      if (fields.length) filter.$or = fields.map(field => ({ [field]: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }));
    }
    const [items, total] = await Promise.all([Model.find(filter).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), Model.countDocuments(filter)]);
    res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { res.status(400).json({ success: false, message: safeError(error) }); }
});

router.post('/content/:resource', async (req: Request, res: Response) => {
  try {
    const Model = contentModels[req.params.resource];
    if (!Model) { res.status(404).json({ success: false, message: 'Unknown content module' }); return; }
    const allowed = Object.keys(Model.schema.obj);
    const payload = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => allowed.includes(key) && !reserved.has(key)));
    const item = await Model.create(payload);
    res.status(201).json({ success: true, data: item });
  } catch (error) { res.status(400).json({ success: false, message: safeError(error) }); }
});

router.get('/content/:resource/:id', async (req: Request, res: Response) => {
  try {
    const Model = contentModels[req.params.resource];
    if (!Model) { res.status(404).json({ success: false, message: 'Unknown content module' }); return; }
    if (!mongoose.isValidObjectId(req.params.id)) { res.status(400).json({ success: false, message: 'Invalid record ID' }); return; }
    const item = await Model.findById(req.params.id).lean();
    if (!item) { res.status(404).json({ success: false, message: 'Record not found' }); return; }
    res.json({ success: true, data: item });
  } catch (error) { res.status(400).json({ success: false, message: safeError(error) }); }
});

router.patch('/content/:resource/:id', async (req: Request, res: Response) => {
  try {
    const Model = contentModels[req.params.resource];
    if (!Model) { res.status(404).json({ success: false, message: 'Unknown content module' }); return; }
    if (!mongoose.isValidObjectId(req.params.id)) { res.status(400).json({ success: false, message: 'Invalid record ID' }); return; }
    const allowed = Object.keys(Model.schema.obj);
    const payload = Object.fromEntries(Object.entries(req.body || {}).filter(([key]) => allowed.includes(key) && !reserved.has(key)));
    if (!Object.keys(payload).length) { res.status(400).json({ success: false, message: 'No editable fields provided' }); return; }
    const item = await Model.findByIdAndUpdate(req.params.id, { $set: payload }, { new: true, runValidators: true, context: 'query' });
    if (!item) { res.status(404).json({ success: false, message: 'Record not found' }); return; }
    res.json({ success: true, data: item });
  } catch (error) { res.status(400).json({ success: false, message: safeError(error) }); }
});

router.delete('/content/:resource/:id', async (req: Request, res: Response) => {
  try {
    const Model = contentModels[req.params.resource];
    if (!Model) { res.status(404).json({ success: false, message: 'Unknown content module' }); return; }
    if (!mongoose.isValidObjectId(req.params.id)) { res.status(400).json({ success: false, message: 'Invalid record ID' }); return; }
    const item = await Model.findByIdAndDelete(req.params.id);
    if (!item) { res.status(404).json({ success: false, message: 'Record not found' }); return; }
    res.json({ success: true, message: 'Record deleted successfully' });
  } catch (error) { res.status(400).json({ success: false, message: safeError(error) }); }
});

export default router;
