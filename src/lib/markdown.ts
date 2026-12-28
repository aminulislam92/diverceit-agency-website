import { marked } from "marked";

/** Text written by the admin in Markdown. Only signed-in admins can write it. */
export const html = (md: string) => ({ __html: marked.parse(md, { async: false, gfm: true }) });
