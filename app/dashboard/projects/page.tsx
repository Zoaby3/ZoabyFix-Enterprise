"use client";

import { useEffect, useState } from "react";

type Project = {
	id: string;
	name: string;
	type: string;
	status: "Planning" | "In progress" | "In review";
	progress: number;
	updated: string;
};

export default function StaffProjectsPage() {
	const [filter, setFilter] = useState("All projects");
	const [projects, setProjects] = useState<Project[]>([]);
	const [loading, setLoading] = useState(true);

	const loadProjects = () => {
		fetch("/api/projects")
			.then((response) => response.json())
			.then((data) => {
				setProjects(data.projects ?? []);
				setLoading(false);
			});
	};

	useEffect(() => {
		loadProjects();
		window.addEventListener("zoabyfix:project-created", loadProjects);
		return () => window.removeEventListener("zoabyfix:project-created", loadProjects);
	}, []);

	const visibleProjects = filter === "All projects" ? projects : projects.filter((project) => project.status === filter);

	return (
		<> 
			<div className="page-heading">
				<div><p className="eyebrow">STAFF · WEB DEVELOPMENT</p><h1>Projects</h1></div>
				<button className="primary-button" onClick={() => window.dispatchEvent(new Event("zoabyfix:open-project"))}>＋ New project</button>
			</div>
			<section className="section-toolbar" aria-label="Project filters">
				{["All projects", "In progress", "In review", "Planning"].map((item) => (
					<button key={item} className={`filter-button ${filter === item ? "active" : ""}`} onClick={() => setFilter(item)}>{item}</button>
				))}
			</section>
			{loading ? (
				<section className="panel large-empty"><h2>Loading projects…</h2></section>
			) : visibleProjects.length ? (
				<section className="project-grid">
					{visibleProjects.map((project) => (
						<article className="project-card" key={project.id}>
							<div className="project-card-top"><div className="project-avatar blue">{project.name.slice(0, 2).toUpperCase()}</div><span className="status-chip planning">{project.status}</span></div>
							<p className="project-type">{project.type}</p><h2>{project.name}</h2>
							<div className="progress-row"><span>Progress</span><strong>{project.progress}%</strong></div>
							<div className="progress-track"><i style={{ width: `${project.progress}%` }} /></div>
						</article>
					))}
				</section>
			) : (
				<section className="panel large-empty"><div className="empty-icon">▧</div><h2>No matching projects</h2><p>There are no projects with this status yet.</p></section>
			)}
		</>
	);
}
