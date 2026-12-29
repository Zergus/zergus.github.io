import React, { useEffect, useState } from "react";
import data from "../data/info.json";
import { LANGUAGES, SUPPORTED_LANGUAGES } from "../types/common";

const sectionLabels = {
  [LANGUAGES.en]: {
    details: "Details",
    skills: "Skills",
    profile: "Profile",
    experience: "Experience",
    certifications: "Certifications",
    education: "Education",
    languages: "Languages",
    hobbies: "Hobbies",
  },
  [LANGUAGES.uk]: {
    details: "Деталі",
    skills: "Навички",
    profile: "Профіль",
    experience: "Досвід",
    certifications: "Сертифікати",
    education: "Освіта",
    languages: "Мови",
    hobbies: "Хобі",
  },
};


type Job = (typeof data.en.jobs)[number];

function groupJobs(jobs: Job[]) {
  const groups: Job[][] = [];
  for (const job of jobs) {
    const previous = groups[groups.length - 1];
    if (previous && previous[0].company === job.company) {
      previous.push(job);
    } else {
      groups.push([job]);
    }
  }
  return groups;
}

function Achievements({ heading, items }: typeof data.en.profile.achievements) {
  return (
    <div>
      <p className="font-semibold">{heading}</p>
      <ul className="list-disc pl-5 mt-1 mb-3 space-y-1">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

const CV = () => {
  const language = new URLSearchParams(window.location.search).get("lang");
  const [locale, setLocale] = useState(language && SUPPORTED_LANGUAGES.includes(language) ? language : LANGUAGES.en);

  const { profile } = data[locale];

  useEffect(() => {
    document.title = `${data[locale].name} — ${data[locale].title}`;
  }, [locale]);

  const updateLanguage = (lang: string) => {
    setLocale(lang);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', lang);
    window.history.replaceState(null, "", url.toString());
  };

  return (
    <div className="container mx-auto p-4 sm:p-8">
      <div className="border-b-2 mb-4 pb-4 flex justify-between">
        <div>
        <h1 className="prose prose-xl text-4xl md:text-6xl font-bold uppercase mb-4">
          {data[locale].name}
        </h1>
        <p className="text-lg sm:text-xl">{data[locale].title}</p>
        </div>
        <div>
          <div className="flex space-x-4 text-lg">
            {SUPPORTED_LANGUAGES.map((lang, idx) => (
              <>
              {idx > 0 && <span>|</span>}
              <a href="#" onClick={() => updateLanguage(lang)} className={locale === lang ? "text-gray-500" : "text-blue-500 font-bold underline"}>{lang}</a>
              </>
              
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row">
        <div className="w-full sm:w-1/3 border-r-0 sm:border-r-2 pr-0 sm:pr-4 pb-4 sm:pb-0">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold mb-4 w-full">
              {sectionLabels[locale].details}
            </h2>
            <ul className="list-inside">
              {data[locale].details.map((detail, index) => (
                <li key={index} className="items-center mb-2">
                  <h3 className="font-semibold text-lg">{detail.label}:</h3>
                  {detail.link ? (
                    <a href={detail.link} className="break-words hover:underline">
                      {detail.value}
                    </a>
                  ) : (
                    <span>{detail.value}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-4">
              {sectionLabels[locale].skills}
            </h2>

            {data[locale].skills.map(({ category, skills }, index) => (
              <div key={index} className="mb-4">
                <h3 className="text-lg font-semibold mb-2">{category}:</h3>
                <ul
                  className="flex flex-wrap gap-4 list-inside list-disc"
                  role="list"
                >
                  {skills.map((skill, i) => (
                    <li key={i} className="text-base underline" role="listitem">
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full sm:w-2/3 pl-0 sm:pl-4 space-y-2 sm:space-y-6">
          <div className="mb-4">
            <h2 className="text-2xl font-semibold">
              {sectionLabels[locale].profile}
            </h2>
            <div className="p-2 space-y-4">
              {profile.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <Achievements {...profile.achievements} />
              <div>
                {profile.highlights.map((line) => <p key={line}>{line}</p>)}
              </div>
              <p>{profile.closing}</p>
            </div>
          </div>

          <div className="space-y-2 sm:space-y-2">
            <h2 className="text-2xl font-semibold">
              {sectionLabels[locale].experience}
            </h2>

            {groupJobs(data[locale].jobs).map((jobs) => (
              <article key={jobs[0].company + jobs[0].years} className="bg-white p-4 rounded-lg shadow-md">
                {jobs.length > 1 && (
                  <h3 className="text-xl font-bold mb-3">{jobs[0].company}</h3>
                )}
                <div className={jobs.length > 1 ? "border-l-2 pl-4 space-y-5" : ""}>
                  {jobs.map(({ company, description, title, years, achievements }) => (
                    <section key={title + years} className="relative">
                      {jobs.length > 1 && (
                        <span aria-hidden="true" className="absolute -left-[23px] top-2 h-3 w-3 rounded-full bg-gray-400 ring-4 ring-white" />
                      )}
                      <h4 className="text-xl font-bold mb-2">{title}</h4>
                      {jobs.length === 1 && <p className="text-lg text-gray-600 mb-2">{company}</p>}
                      <p className="text-sm text-gray-500 mb-2">{years}</p>
                      {achievements && <Achievements {...achievements} />}
                      <p className="text-base">{description}</p>
                    </section>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <section className="space-y-2">
            <h2 className="text-2xl font-semibold">{sectionLabels[locale].certifications}</h2>
            <ul className="p-2 space-y-2">
              {data[locale].certifications.map(({ title, issuer, link }) => (
                <li key={link}>
                  <a className="text-lg font-semibold text-blue-700 underline" href={link}>{title}</a>
                  <span className="text-gray-600"> — {issuer}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="space-y-2 sm:space-y-2">
            <h2 className="text-2xl font-semibold">
              {sectionLabels[locale].education}
            </h2>
            {data[locale].education.map(({ degree, school, years }, index) => (
              <div key={index} className="p-2">
                <div className="mb-2">
                  <span className="text-xl font-bold">{degree}</span>
                </div>
                <div className="mb-2">
                  <span className="text-lg text-gray-600">{school}</span>
                </div>
                <div className="text-sm text-gray-500">
                  <span>{years}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 sm:space-y-2">
            <h2 className="text-2xl font-semibold">
              {sectionLabels[locale].languages}
            </h2>
            {data[locale].languages.map(({ language, level }, index) => (
              <div key={index} className="p-2">
                <div className="mb-2">
                  <span className="text-xl font-bold">{language}</span>
                </div>
                <div className="text-sm text-gray-500">
                  <span>{level}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mb-2">
            <h2 className="text-2xl font-semibold">
              {sectionLabels[locale].hobbies}
            </h2>
            <p className="sm:text-md p-2">{data[locale].hobbies}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CV;
