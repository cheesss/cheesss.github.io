import { getCollection } from 'astro:content';

// The ongoing study has no results table or separate case study yet.
const sqStudy = {
  anchor: 'sq',
  title: 'Visuo-Tactile Object Shape and Pose Estimation',
  status: '2026 · Ongoing',
  affiliation: 'RILAB, Korea University',
  summary: 'I use superquadrics (SQs) to estimate object shape and pose from RGB-D observations and fingertip contacts. I study how a robot can distinguish hidden geometry from depth errors or object motion and decide where to look or touch next.',
};

export async function researchEntries() {
  const projects = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
  return [projects[0], sqStudy, ...projects.slice(1)];
}
