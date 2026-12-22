import { createFileRoute } from "@tanstack/react-router";

import { JobPage, JobUnavailable } from "@/components/site/careers/JobPage";
import { SCHEMA_EMPLOYMENT, jobLocation, type Job } from "@/data/careers";
import { COMPANY, SITE_URL } from "@/data/site";
import { getPublicJob } from "@/lib/careers-api";
import { webPage } from "@/lib/schema";
import { absoluteUrl, canonicalUrl, pageHead } from "@/lib/seo";

/** schema.org JobPosting — what Google for Jobs reads. */
function jobPosting(job: Job) {
  const description = [
    job.summary,
    job.about,
    job.responsibilities.length ? `Responsibilities:\n- ${job.responsibilities.join("\n- ")}` : "",
    job.requirements.length ? `Requirements:\n- ${job.requirements.join("\n- ")}` : "",
    job.certifications.length ? `Certifications: ${job.certifications.join(", ")}` : "",
    job.benefits.length ? `Benefits:\n- ${job.benefits.join("\n- ")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  const pay =
    job.showPay && (job.payMin !== null || job.payMax !== null)
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: "USD",
            value: {
              "@type": "QuantitativeValue",
              ...(job.payMin !== null ? { minValue: job.payMin } : {}),
              ...(job.payMax !== null ? { maxValue: job.payMax } : {}),
              unitText: job.payPeriod === "hour" ? "HOUR" : "YEAR",
            },
          },
        }
      : {};
  return {
    "@type": "JobPosting",
    "@id": `${canonicalUrl(`/careers/${job.slug}`)}#job`,
    title: job.title,
    description: description.replace(/\n/g, "<br>"),
    identifier: { "@type": "PropertyValue", name: COMPANY, value: job.id },
    datePosted: (job.postedAt ?? job.createdAt).slice(0, 10),
    ...(job.closesAt ? { validThrough: `${job.closesAt}T23:59:59` } : {}),
    employmentType: SCHEMA_EMPLOYMENT[job.type],
    hiringOrganization: {
      "@type": "Organization",
      name: COMPANY,
      sameAs: SITE_URL,
      logo: absoluteUrl("/brand/ras-logo.svg"),
    },
    ...(job.workplace === "Remote"
      ? {
          jobLocationType: "TELECOMMUTE",
          applicantLocationRequirements: { "@type": "Country", name: "USA" },
        }
      : {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              ...(job.city ? { addressLocality: job.city } : {}),
              ...(job.state ? { addressRegion: job.state } : {}),
              addressCountry: "US",
            },
          },
        }),
    directApply: true,
    ...pay,
  };
}

export const Route = createFileRoute("/careers/$slug")({
  loader: ({ params }) => getPublicJob({ data: { slug: params.slug } }),
  staleTime: 0,
  head: ({ loaderData, params }) => {
    const path = `/careers/${params.slug}`;
    const job = loaderData?.job;
    if (!job)
      return pageHead({
        title: "Position closed | Careers | Right Angle Solutions",
        description:
          "This position is no longer open. See current openings at Right Angle Solutions.",
        path,
        noindex: true,
      });
    const title = `${job.title} — ${jobLocation(job)} | Careers at RAS`;
    const description =
      job.summary ||
      `${job.type} ${job.title} position with Right Angle Solutions in ${jobLocation(job)}. Apply online.`;
    return pageHead({
      title,
      description: description.slice(0, 300),
      path,
      image: "/images/field/crew-huddle.jpg",
      schema: [
        ...webPage({
          path,
          name: title,
          description,
          trail: [
            { name: "Careers", path: "/careers" },
            { name: job.title, path },
          ],
        }),
        jobPosting(job),
      ],
    });
  },
  component: function Job() {
    const data = Route.useLoaderData();
    return data.job ? (
      <JobPage job={data.job} />
    ) : (
      <JobUnavailable title={"title" in data ? data.title : undefined} />
    );
  },
});
