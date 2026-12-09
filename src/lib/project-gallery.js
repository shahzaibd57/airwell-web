// Add only owner-approved projects with permission to publish both photographs.
// Images must be local files under public/images/. See README for the entry format.
export const projectGallery = [];

export function approvedProjects(projects = projectGallery) {
  const localImage = value => typeof value === 'string' &&
    /^\/images\/[a-z0-9][a-z0-9/_-]*\.(?:jpe?g|png|webp)$/i.test(value) &&
    !value.split('/').includes('..');
  const text = value => typeof value === 'string' && value.trim().length > 0;
  return projects.filter(project => project && project.approved === true &&
    text(project.title) && text(project.beforeAlt) && text(project.afterAlt) &&
    localImage(project.beforeImage) && localImage(project.afterImage));
}
