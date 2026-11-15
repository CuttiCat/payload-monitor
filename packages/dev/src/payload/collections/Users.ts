import type { CollectionConfig } from "payload"

/** Auth collection for the playground admin. `role` drives the monitor `access` gate. */
export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  fields: [
    {
      name: "role",
      type: "select",
      options: ["admin", "editor"],
      defaultValue: "editor",
      required: true,
    },
  ],
}
