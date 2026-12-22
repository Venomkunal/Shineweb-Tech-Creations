import mongoose, { Schema, type Document } from "mongoose";

export interface ISolution extends Document {
  number: string;
  title: string;
  slug: string;
  description: string;
  href: string;
  icon: string;
  tags: string[];

  type: "industry" | "capability";
  order: number;
  active: boolean;

  hero: {
    eyebrow: string;
    heading: string;
    subheading: string;
    image: string;
    primaryButtonText: string;
    primaryButtonHref: string;
    secondaryButtonText: string;
    secondaryButtonHref: string;
  };

  overview: {
    title: string;
    description: string;
    highlights: string[];
  };

  challenges: {
    title: string;
    description: string;
    icon: string;
  }[];

  features: {
    title: string;
    description: string;
    icon: string;
  }[];

  process: {
    title: string;
    description: string;
  }[];

  relatedSlugs: string[];

  seo: {
    title: string;
    description: string;
  };
}

const SolutionSchema = new Schema<ISolution>(
  {
    number: {
      type: String,
      default: "",
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    description: {
      type: String,
      required: true,
    },

    href: {
      type: String,
      required: true,
    },

    icon: {
      type: String,
      default: "Layers",
    },

    tags: {
      type: [String],
      default: [],
    },

    type: {
      type: String,
      enum: ["industry", "capability"],
      required: true,
    },

    order: {
      type: Number,
      default: 0,
    },

    active: {
      type: Boolean,
      default: true,
      index: true,
    },

    hero: {
      eyebrow: { type: String, default: "OUR SOLUTIONS" },
      heading: { type: String, default: "" },
      subheading: { type: String, default: "" },
      image: { type: String, default: "" },
      primaryButtonText: {
        type: String,
        default: "Request a Consultation",
      },
      primaryButtonHref: {
        type: String,
        default: "/contact",
      },
      secondaryButtonText: {
        type: String,
        default: "Explore Our Services",
      },
      secondaryButtonHref: {
        type: String,
        default: "/services",
      },
    },

    overview: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      highlights: { type: [String], default: [] },
    },

    challenges: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        icon: { type: String, default: "ShieldCheck" },
      },
    ],

    features: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        icon: { type: String, default: "Layers" },
      },
    ],

    process: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
      },
    ],

    relatedSlugs: {
      type: [String],
      default: [],
    },

    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Solution ||
  mongoose.model<ISolution>("Solution", SolutionSchema);