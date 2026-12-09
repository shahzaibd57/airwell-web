import test from 'node:test';
import assert from 'node:assert/strict';
import { approvedProjects, projectGallery } from '../src/lib/project-gallery.js';

const project = {
  title: 'Approved project', approved: true,
  beforeImage: '/images/project-before.jpg', beforeAlt: 'Equipment before service',
  afterImage: '/images/project-after.webp', afterAlt: 'Equipment after service'
};

test('project gallery starts empty and displays only complete approved local image pairs', () => {
  assert.deepEqual(approvedProjects(projectGallery), []);
  assert.deepEqual(approvedProjects([project, { ...project, approved: false }, { ...project, afterAlt: '' }]), [project]);
});

test('project gallery rejects external or unsafe image paths', () => {
  for (const beforeImage of ['https://example.com/photo.jpg', '/images/../private.jpg', '/images/photo.svg']) {
    assert.deepEqual(approvedProjects([{ ...project, beforeImage }]), []);
  }
});
