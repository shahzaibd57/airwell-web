import test from 'node:test';
import assert from 'node:assert/strict';
import { bookingSchema, productSchema } from '../src/lib/validation.js';

const product = {
  slug: 'ac-compressor', name: 'AC Compressor', image: '/images/compressor.jpg',
  category: 'Compressors', description: 'Replacement compressor.', sku: 'AW-COMP-01',
  brand: 'Example', priceMinor: 3850000, stock: 4, status: 'published', featured: false,
  modelNumber: 'COMP-220', galleryImages: ['/images/compressor-detail.jpg'],
  technicalSpecifications: ['Voltage: 220V', 'Frequency: 50Hz'],
  compatibility: 'Confirm the installed unit model and replacement part number.',
  warranty: 'Terms confirmed in writing before purchase.',
  returnConditions: 'Uninstalled items only; confirm before ordering.',
  deliveryCoverage: 'Confirmed areas only.', deliveryEstimate: 'Confirm at checkout.'
};

test('product records accept gallery, technical and policy details', () => {
  const parsed = productSchema.parse(product);
  assert.deepEqual(parsed.galleryImages, ['/images/compressor-detail.jpg']);
  assert.deepEqual(parsed.technicalSpecifications, ['Voltage: 220V', 'Frequency: 50Hz']);
  assert.equal(parsed.modelNumber, 'COMP-220');
});

test('product gallery image paths and list bounds are validated', () => {
  assert.equal(productSchema.safeParse({ ...product, galleryImages: ['/images/../private.jpg'] }).success, false);
  assert.equal(productSchema.safeParse({ ...product, galleryImages: Array(13).fill('/images/compressor.jpg') }).success, false);
});

test('compatibility enquiries need a product, while service bookings still need a service', () => {
  const common = { name: 'Test Customer', phone: '03001234567', acceptPrivacy: true };
  assert.equal(bookingSchema.safeParse({ ...common, productSlug: 'ac-compressor' }).success, true);
  assert.equal(bookingSchema.safeParse({ ...common, serviceSlug: 'ac-repair' }).success, true);
  assert.equal(bookingSchema.safeParse(common).success, false);
  assert.equal(bookingSchema.safeParse({ ...common, serviceSlug: 'ac-repair', productSlug: 'ac-compressor' }).success, false);
});
