import React from 'react';
import { DEVELOPER_PROFILE } from '../config/developer';
import { isValidExternalUrl } from '../config/constants';
import {
  Code2,
  Terminal,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  ArrowLeft,
  CheckCircle2,
  Boxes,
} from 'lucide-react';

interface DeveloperPageProps {
  onNavigate: (route: string) => void;
}

export const DeveloperPage: React.FC<DeveloperPageProps> = ({ onNavigate }) => {
  const { name, title, brand, bio, skills, project, links } = DEVELOPER_PROFILE;

  const hasGithub = isValidExternalUrl(links.github);
  const hasPortfolio = isValidExternalUrl(links.portfolio);
  const hasLinkedin = isValidExternalUrl(links.linkedin);
  const hasAnyLinks = hasGithub || hasPortfolio || hasLinkedin;

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-16 pt-2">
      <div>
        <button
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors py-1.5 px-3 rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Storefront
        </button>
      </div>

      <section className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 p-8 sm:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium tracking-wide">
            <Code2 className="w-3.5 h-3.5" />
            <span>About the Developer</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {name}
            </h1>
            <p className="text-base sm:text-lg font-medium text-indigo-400">{title}</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-400 tracking-wider uppercase">
              {brand}
            </p>
          </div>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl pt-2">
            "{bio}"
          </p>

          {hasAnyLinks && (
            <div className="pt-3 flex flex-wrap items-center gap-3">
              {hasGithub && (
                <a
                  href={links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-medium text-slate-200 hover:text-white hover:border-indigo-500/50 transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              )}
              {hasPortfolio && (
                <a
                  href={links.portfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-medium text-slate-200 hover:text-white hover:border-indigo-500/50 transition-colors"
                >
                  <Globe className="w-4 h-4" />
                  <span>Portfolio</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              )}
              {hasLinkedin && (
                <a
                  href={links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-medium text-slate-200 hover:text-white hover:border-indigo-500/50 transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-white font-bold text-lg">
          <Terminal className="w-5 h-5 text-indigo-400" />
          <h2>Core Technical Proficiencies</h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          Technologies and development methodologies utilized across modern web and mobile platforms.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-2">
          {skills.map((skill) => (
            <div
              key={skill}
              className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors text-center flex flex-col items-center justify-center gap-1.5 shadow-sm"
            >
              <div className="w-2 h-2 rounded-full bg-indigo-500" />
              <span className="text-xs font-semibold text-slate-200">{skill}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl bg-slate-900 border border-slate-800 p-8 sm:p-10 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider">
            <Boxes className="w-4 h-4" />
            <span>Architecture & Capabilities</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">About This Project</h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
            {project.description}
          </p>
        </div>

        <div className="pt-2 border-t border-slate-800/80 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            It demonstrates:
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {project.demonstrations.map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs sm:text-sm text-slate-200"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Built & Designed By
          </span>
          <h3 className="text-xl font-bold text-white tracking-tight">{name}</h3>
          <p className="text-xs sm:text-sm text-indigo-400 font-medium">{title}</p>
          <p className="text-xs text-slate-400">{brand}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('/products')}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.01]"
          >
            Explore Application Catalog
          </button>
        </div>
      </section>
    </div>
  );
};
