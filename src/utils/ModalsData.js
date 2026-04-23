export const MODALS = [
  {
    key: "lanyard",
    title: "Export Lanyard",
    description:
      "Export your lanyard data to a structured file format for external use.",
    icon: "⬆",
    accent: "blue",
    actionLabel: "Export Lanyard",
    fields: [
      {
        label: "File Format",
        type: "select",
        options: ["PDF"]
      }
    ]
  },
  {
    key: "einvitation",
    title: "Export E-Invitation",
    description:
      "Generate and export e-invitation files ready for distribution.",
    icon: "✉",
    accent: "purple",
    actionLabel: "Export E-Invitation",
    fields: [
      {
        label: "Export Format",
        type: "select",
        options: ["PDF", "PNG"]
      },
      {
        label: "Recipient Group",
        type: "select",
        options: ["All Guests", "VIP Only", "Custom List"]
      }
    ]
  }
];

export const ACCENT_MAP = {
  blue: {
    iconBg: "bg-blue-500/15",
    iconText: "text-blue-400",
    border: "hover:border-blue-500",
    shadow: "hover:shadow-blue-500/20",
    confirm: "bg-blue-500 hover:bg-blue-400"
  },
  purple: {
    iconBg: "bg-purple-500/15",
    iconText: "text-purple-400",
    border: "hover:border-purple-500",
    shadow: "hover:shadow-purple-500/20",
    confirm: "bg-purple-500 hover:bg-purple-400"
  },
  emerald: {
    iconBg: "bg-emerald-500/15",
    iconText: "text-emerald-400",
    border: "hover:border-emerald-500",
    shadow: "hover:shadow-emerald-500/20",
    confirm: "bg-emerald-500 hover:bg-emerald-400"
  },
  rose: {
    iconBg: "bg-rose-500/15",
    iconText: "text-rose-400",
    border: "hover:border-rose-500",
    shadow: "hover:shadow-rose-500/20",
    confirm: "bg-rose-500 hover:bg-rose-400"
  }
};
