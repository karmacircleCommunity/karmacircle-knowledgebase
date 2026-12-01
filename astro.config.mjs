// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import starlightLlmsTxt from "starlight-llms-txt";

export default defineConfig({
  site: "https://knowledgebase.karmacircle.org",
  vite: {
    // Mermaid is one large chunk, loaded only on pages that have a diagram.
    build: { chunkSizeWarningLimit: 3000 },
  },
  integrations: [
    starlight({
      title: "KarmaCircle Knowledge Base",
      description:
        "How KarmaCircle works: features, flows, tech stack and architecture, written for people and for AI tools.",
      logo: {
        light: "./src/assets/karmacircle-mark-light.svg",
        dark: "./src/assets/karmacircle-mark-dark.svg",
        alt: "KarmaCircle",
      },
      favicon: "/favicon.svg",
      head: [
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
      ],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/karmacircleCommunity/karmacircle-knowledgebase",
        },
      ],
      editLink: {
        baseUrl:
          "https://github.com/karmacircleCommunity/karmacircle-knowledgebase/edit/main/",
      },
      lastUpdated: true,
      customCss: ["./src/styles/brand.css"],
      components: {
        Head: "./src/components/Head.astro",
      },
      sidebar: [
        {
          label: "Start here",
          items: [
            { label: "Welcome", link: "/" },
            "start-here/how-to-read",
            "start-here/product-at-a-glance",
            "start-here/glossary",
          ],
        },
        { label: "Platform", items: [{ autogenerate: { directory: "platform" } }] },
        { label: "Events", items: [{ autogenerate: { directory: "events" } }] },
        { label: "Organizations", items: [{ autogenerate: { directory: "organizations" } }] },
        { label: "Payments", items: [{ autogenerate: { directory: "payments" } }] },
        { label: "Accounts", items: [{ autogenerate: { directory: "accounts" } }] },
        { label: "Web app", items: [{ autogenerate: { directory: "web-app" } }] },
      ],
      plugins: [
        starlightLlmsTxt({
          projectName: "KarmaCircle",
          description:
            "KarmaCircle is a platform that connects NGOs, charities and volunteers. Organizations publish profiles and host events; people follow organizations, join events and support them with payments.",
          details:
            "Each page describes how a feature works in the current code, with the API routes, database tables and source files behind it. Source code: https://github.com/karmacircleCommunity/KarmaCircle",
        }),
      ],
    }),
  ],
});
