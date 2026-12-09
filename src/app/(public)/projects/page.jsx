import Link from 'next/link';
import Photo from '@/components/Photo';
import { PageBanner } from '@/components/Sections';
import { approvedProjects } from '@/lib/project-gallery';
import { pageMetadata } from '@/lib/seo';

const projects = approvedProjects();
export const metadata = pageMetadata('/projects', 'Our Projects', 'Before and after photographs of approved air-conditioning projects.', { noindex: projects.length === 0 });

export default function Projects() {
  return <>
    <PageBanner label="Projects" title="Before and after" description="A look at completed work, shared with permission."/>
    <section className="section container" aria-label="Project gallery">
      {projects.length ? <div className="project-gallery">
        {projects.map(project => <article className="project-card" key={project.title}>
          <h2>{project.title}</h2>
          {project.description && <p>{project.description}</p>}
          <div className="project-pair">
            <figure><Photo src={project.beforeImage} alt={project.beforeAlt} className="project-photo" sizes="(max-width: 650px) 100vw, 50vw"/><figcaption>Before</figcaption></figure>
            <figure><Photo src={project.afterImage} alt={project.afterAlt} className="project-photo" sizes="(max-width: 650px) 100vw, 50vw"/><figcaption>After</figcaption></figure>
          </div>
        </article>)}
      </div> : <div className="panel">
        <h2>Project photographs coming soon</h2>
        <p>We will share before and after photographs here when approved projects are available.</p>
        <Link className="text-link" href="/contact">Ask about our services</Link>
      </div>}
    </section>
  </>;
}
