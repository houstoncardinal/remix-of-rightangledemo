import { createFileRoute } from "@tanstack/react-router";

import { CareersPage } from "@/components/site/careers/CareersPage";
import { getPublicJobs } from "@/lib/careers-api";
import { itemList, webPage } from "@/lib/schema";
import { pageHead } from "@/lib/seo";

const title = "Careers & Open Positions | Right Angle Solutions";
const description =
  "Join Right Angle Solutions: open positions in facility services, safety, water infrastructure, construction and emergency response nationwide. Apply online in minutes.";

/** /careers — live job listings from /admin › Careers (fresh on every visit). */
export const Route = createFileRoute("/careers/")({
  loader: () => getPublicJobs(),
  staleTime: 0,
  head: ({ loaderData }) =>
    pageHead({
      title,
      description,
      path: "/careers",
      image: "/images/field/crew-huddle.jpg",
      schema: [
        ...webPage({
          path: "/careers",
          name: title,
          description,
          type: "CollectionPage",
          trail: [{ name: "Careers", path: "/careers" }],
        }),
        ...(loaderData?.jobs.length
          ? [
              itemList(
                "/careers",
                "Open positions at Right Angle Solutions",
                loaderData.jobs.map((job) => ({
                  name: job.title,
                  path: `/careers/${job.slug}`,
                  description: job.summary,
                })),
              ),
            ]
          : []),
      ],
    }),
  component: function Careers() {
    const { jobs } = Route.useLoaderData();
    return <CareersPage jobs={jobs} />;
  },
});
