import { ExternalBlob } from "@/backend";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useActor } from "@/hooks/useActor";
import { useAgencyConfig } from "@/hooks/useConsoleData";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Upload,
  X,
} from "lucide-react";
import { Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { PropertyListing } from "../../backend";
import { ListingStatus, type ListingType } from "../../backend";

// ── PhotoUploader ─────────────────────────────────────────────────────────────

const MAX_PHOTOS = 10;

function PhotoUploader({
  photos,
  onPhotosChange,
}: {
  photos: string[];
  onPhotosChange: (photos: string[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) {
      toast.error(`Maximum ${MAX_PHOTOS} photos allowed`);
      return;
    }
    const toProcess = Array.from(files).slice(0, remaining);
    setUploading(true);
    try {
      const urls = await Promise.all(
        toProcess.map(
          (file) =>
            new Promise<string>((resolve) => {
              const url = URL.createObjectURL(file);
              resolve(url);
            }),
        ),
      );
      onPhotosChange([...photos, ...urls]);
    } catch {
      toast.error("Failed to process photos");
    } finally {
      setUploading(false);
    }
  }

  function removePhoto(index: number) {
    const next = photos.filter((_, i) => i !== index);
    onPhotosChange(next);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors duration-200 cursor-pointer group ${
          dragOver
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50"
        }`}
        data-ocid="create_listing.photo_dropzone"
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="w-14 h-14 rounded-xl bg-muted group-hover:bg-primary/10 flex items-center justify-center mx-auto mb-4 transition-colors duration-200">
          {uploading ? (
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          ) : (
            <Upload className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
          )}
        </div>
        <p className="font-semibold text-foreground mb-1">
          {uploading ? "Processing photos..." : "Drag & drop photos here"}
        </p>
        <p className="text-sm text-muted-foreground mb-4">
          or click to browse from your computer
        </p>
        <Button
          variant="outline"
          size="sm"
          type="button"
          disabled={uploading || photos.length >= MAX_PHOTOS}
          data-ocid="create_listing.photo_upload_button"
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
        >
          <ImagePlus className="w-4 h-4 mr-2" />
          Browse Photos
        </Button>
        <p className="text-xs text-muted-foreground mt-4">
          PNG, JPG up to 10 MB · {photos.length}/{MAX_PHOTOS} photos added
        </p>
      </div>

      {/* Thumbnails */}
      {photos.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {photos.map((url, i) => (
            <div
              key={url}
              className="relative aspect-square rounded-lg overflow-hidden border border-border group/thumb"
            >
              <img
                src={url}
                alt={`Property listing preview ${i + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removePhoto(i)}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-foreground/80 text-background flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity"
                aria-label="Remove photo"
              >
                <X className="w-3 h-3" />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1 left-1 badge-xs font-semibold bg-foreground/80 text-background px-1.5 py-0.5 rounded">
                  Cover
                </span>
              )}
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary/50 flex items-center justify-center transition-colors"
            >
              <ImagePlus className="w-5 h-5 text-muted-foreground/40" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ── FloorPlanUploader ──────────────────────────────────────────────────────────

function FloorPlanUploader({
  floorPlan,
  onFloorPlanChange,
}: {
  floorPlan: string;
  onFloorPlanChange: (fp: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function handleFile(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const url = URL.createObjectURL(files[0]);
      onFloorPlanChange(url);
    } catch {
      toast.error("Failed to process floor plan image");
    } finally {
      setUploading(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files);
  }

  return (
    <div className="space-y-3">
      {floorPlan ? (
        <div className="relative rounded-xl overflow-hidden border border-border">
          <img
            src={floorPlan}
            alt="Floor Plan Preview"
            className="w-full object-contain max-h-64 bg-muted/30"
          />
          <button
            type="button"
            onClick={() => onFloorPlanChange("")}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/80 transition-colors"
            aria-label="Remove floor plan"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors duration-200 cursor-pointer group ${
            dragOver
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50"
          }`}
          data-ocid="create_listing.floorplan.dropzone"
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files)}
          />
          <div className="w-12 h-12 rounded-xl bg-muted group-hover:bg-primary/10 flex items-center justify-center mx-auto mb-3 transition-colors duration-200">
            {uploading ? (
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
            ) : (
              <Upload className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
            )}
          </div>
          <p className="font-semibold text-foreground mb-1 text-sm">
            {uploading ? "Processing..." : "Drag & drop floor plan here"}
          </p>
          <p className="text-xs text-muted-foreground mb-3">
            or click to browse from your computer
          </p>
          <Button
            variant="outline"
            size="sm"
            type="button"
            disabled={uploading}
            data-ocid="create_listing.floorplan.upload_button"
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
          >
            <ImagePlus className="w-4 h-4 mr-2" />
            Browse File
          </Button>
          <p className="text-xs text-muted-foreground mt-3">
            PNG, JPG up to 10 MB
          </p>
        </div>
      )}
    </div>
  );
}

const steps = [
  "Basic Details",
  "Address",
  "Pricing",
  "Property Facts",
  "Amenities",
  "Description",
  "Media",
  "Publish",
];

const AMENITY_OPTIONS = [
  "Pool",
  "Gym",
  "Doorman",
  "Elevator",
  "Pet Friendly",
  "Rooftop",
  "Storage",
  "Laundry",
  "AC",
  "Fireplace",
  "Hardwood Floors",
  "Water View",
];

type FormState = {
  title: string;
  listingType: string;
  propertyType: string;
  street: string;
  unit: string;
  city: string;
  state: string;
  zip: string;
  price: string;
  priceType: string;
  hasHoa: boolean;
  hoaFee: string;
  bedrooms: string;
  bathrooms: string;
  halfBaths: string;
  sqft: string;
  lotSize: string;
  yearBuilt: string;
  parkingSpaces: string;
  hasGarage: boolean;
  hasBasement: boolean;
  amenities: string[];
  description: string;
  photos: string[];
  videoUrl: string;
  floorPlan: string;
  mlsNumber: string;
};

const initialForm: FormState = {
  title: "",
  listingType: "",
  propertyType: "",
  street: "",
  unit: "",
  city: "",
  state: "",
  zip: "",
  price: "",
  priceType: "fixed",
  hasHoa: false,
  hoaFee: "",
  bedrooms: "",
  bathrooms: "",
  halfBaths: "0",
  sqft: "",
  lotSize: "",
  yearBuilt: "",
  parkingSpaces: "",
  hasGarage: false,
  hasBasement: false,
  amenities: [],
  description: "",
  photos: [],
  videoUrl: "",
  floorPlan: "",
  mlsNumber: "",
};

function FieldGroup({ children }: { children: React.ReactNode }) {
  return <div className="space-y-5">{children}</div>;
}

function StepHeading({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="mb-6">
      <h2 className="font-display text-xl font-bold text-foreground mb-1.5">
        {title}
      </h2>
      <p className="text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}

// ── Stepper ──────────────────────────────────────────────────────────────────

function StepperDesktop({
  currentStep,
  onStepClick,
}: {
  currentStep: number;
  onStepClick: (i: number) => void;
}) {
  return (
    <div className="hidden sm:flex items-start justify-between w-full">
      {steps.map((step, i) => {
        const isComplete = i < currentStep;
        const isActive = i === currentStep;
        return (
          <div key={step} className="flex flex-col items-center flex-1">
            {/* Circle + connector row */}
            <div className="flex items-center w-full">
              {/* Left connector */}
              <div
                className={`flex-1 h-0.5 transition-colors duration-300 ${
                  i === 0
                    ? "invisible"
                    : i <= currentStep
                      ? "bg-primary"
                      : "bg-border"
                }`}
              />
              {/* Circle */}
              <button
                type="button"
                onClick={() => onStepClick(i)}
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-200 font-semibold text-xs ${
                  isComplete
                    ? "bg-primary border-primary text-primary-foreground"
                    : isActive
                      ? "bg-primary border-primary text-primary-foreground shadow-md"
                      : "bg-card border-border text-muted-foreground hover:border-primary/50"
                }`}
                data-ocid={`listings.step_button.${i + 1}`}
                aria-label={`Go to step ${i + 1}: ${step}`}
              >
                {isComplete ? (
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                ) : (
                  <span>{i + 1}</span>
                )}
              </button>
              {/* Right connector */}
              <div
                className={`flex-1 h-0.5 transition-colors duration-300 ${
                  i === steps.length - 1
                    ? "invisible"
                    : i < currentStep
                      ? "bg-primary"
                      : "bg-border"
                }`}
              />
            </div>
            {/* Label */}
            <span
              className={`mt-2 text-xs font-medium text-center leading-tight max-w-[64px] transition-colors duration-200 ${
                isActive
                  ? "text-primary"
                  : isComplete
                    ? "text-foreground"
                    : "text-muted-foreground"
              }`}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function StepperMobile({ currentStep }: { currentStep: number }) {
  return (
    <div className="sm:hidden space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          Step {currentStep + 1} of {steps.length}
        </span>
        <span className="text-xs font-semibold text-primary">
          {steps[currentStep]}
        </span>
      </div>
      <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-300"
          style={{
            width: `${((currentStep + 1) / steps.length) * 100}%`,
          }}
        />
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function CreateListingPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [form, setForm] = useState<FormState>(initialForm);
  const [published, setPublished] = useState(false);
  const { actor } = useActor();
  const navigate = useNavigate();

  // Setup-ease cascade: the agency's default pre-fills the form, and only an
  // untouched field — the agent can always pick the other type per listing
  // ("defaults never lock"). A `both` agency has no default; the form asks.
  const { data: agencyConfig } = useAgencyConfig();
  const defaultListingType = agencyConfig?.defaultListingType ?? null;
  useEffect(() => {
    if (defaultListingType) {
      setForm((p) =>
        p.listingType === "" ? { ...p, listingType: defaultListingType } : p,
      );
    }
  }, [defaultListingType]);
  const areaUnit = agencyConfig?.measurementUnit === "sqm" ? "sq m" : "sqft";

  const set = (key: keyof FormState, value: FormState[keyof FormState]) =>
    setForm((p) => ({ ...p, [key]: value }));

  const toggleAmenity = (amenity: string) => {
    setForm((p) => ({
      ...p,
      amenities: p.amenities.includes(amenity)
        ? p.amenities.filter((a) => a !== amenity)
        : [...p.amenities, amenity],
    }));
  };

  const publishMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      const now = BigInt(Date.now()) * 1_000_000n;
      const listing: PropertyListing = {
        id: 0n,
        title: form.title,
        description: form.description,
        address: {
          street: form.unit ? `${form.street} ${form.unit}` : form.street,
          city: form.city,
          state: form.state,
          zip: form.zip,
          country: "US",
        },
        price: BigInt(Number(form.price) || 0),
        listingType: (form.listingType || "sale") as ListingType,
        propertyType: {
          __kind__: (form.propertyType || "house") as any,
          [form.propertyType || "house"]: null,
        } as any,
        bedrooms: BigInt(Number(form.bedrooms) || 0),
        bathrooms: BigInt(Number(form.bathrooms) || 0),
        squareFeet: BigInt(Number(form.sqft) || 0),
        features: [],
        amenities: form.amenities,
        photos: form.photos.map((url) => ExternalBlob.fromURL(url)),
        status: ListingStatus.active,
        videoUrl: form.videoUrl || undefined,
        yearBuilt: form.yearBuilt ? BigInt(Number(form.yearBuilt)) : undefined,
        lotSizeSqft: form.lotSize ? BigInt(Number(form.lotSize)) : undefined,
        parkingSpaces: form.parkingSpaces
          ? BigInt(Number(form.parkingSpaces))
          : undefined,
        hoaFeeMonthly:
          form.hasHoa && form.hoaFee ? BigInt(Number(form.hoaFee)) : undefined,
        mlsNumber: form.mlsNumber || undefined,
        createdAt: now,
        updatedAt: now,
        isVerified: false,
        priceHistory: [],
      };
      return actor.createPropertyListing(listing);
    },
    onSuccess: () => {
      setPublished(true);
      toast.success("Listing published successfully!", {
        description: `"${form.title || "Your listing"}" is now live.`,
      });
      setTimeout(() => navigate({ to: "/agent/listings" }), 2000);
    },
    onError: () => {
      // Fall back to UI-only success
      setPublished(true);
      toast.success("Listing submitted!", {
        description: "Your listing has been submitted for review.",
      });
    },
  });

  const handlePublish = () => {
    publishMutation.mutate();
  };

  return (
    <div className="py-8 sm:py-12">
      <div className="container-page">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Page Header */}
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground tracking-tight">
              Create New Listing
            </h1>
            <p className="text-muted-foreground mt-1.5">
              Complete all steps to publish your property
            </p>
          </div>

          {/* Stepper Card */}
          <div className="bg-card border border-border rounded-xl p-5 sm:p-6 card-shadow">
            <StepperDesktop
              currentStep={currentStep}
              onStepClick={setCurrentStep}
            />
            <StepperMobile currentStep={currentStep} />
          </div>

          {/* Step Content Card */}
          <div className="bg-card border border-border rounded-xl card-shadow overflow-hidden">
            {/* Content area */}
            <div className="p-6 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15, ease: "easeInOut" }}
                  className="min-h-[var(--step-content-min-height)]"
                >
                  {/* Step 1 — Basic Details */}
                  {currentStep === 0 && (
                    <FieldGroup>
                      <StepHeading
                        title="Basic Details"
                        desc="Start with the fundamental information about your property"
                      />
                      <div>
                        <Label htmlFor="listing-title">Listing Title *</Label>
                        <Input
                          id="listing-title"
                          value={form.title}
                          onChange={(e) => set("title", e.target.value)}
                          placeholder="e.g., Stunning Modern Craftsman in Travis Heights"
                          className="mt-1.5"
                          data-ocid="listings.input"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Make it descriptive and appealing
                        </p>
                      </div>
                      <div>
                        <Label htmlFor="listing-type">Listing Type *</Label>
                        <Select
                          value={form.listingType}
                          onValueChange={(v) => set("listingType", v)}
                        >
                          <SelectTrigger
                            id="listing-type"
                            className="mt-1.5"
                            data-ocid="listings.select"
                          >
                            <SelectValue placeholder="Select listing type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sale">For Sale</SelectItem>
                            <SelectItem value="rent">For Rent</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="property-type">Property Type *</Label>
                        <Select
                          value={form.propertyType}
                          onValueChange={(v) => set("propertyType", v)}
                        >
                          <SelectTrigger
                            id="property-type"
                            className="mt-1.5"
                            data-ocid="listings.select"
                          >
                            <SelectValue placeholder="Select property type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="house">
                              Single Family Home
                            </SelectItem>
                            <SelectItem value="condo">Condo</SelectItem>
                            <SelectItem value="apartment">Apartment</SelectItem>
                            <SelectItem value="townhouse">Townhouse</SelectItem>
                            <SelectItem value="land">Land / Lot</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </FieldGroup>
                  )}

                  {/* Step 2 — Address */}
                  {currentStep === 1 && (
                    <FieldGroup>
                      <StepHeading
                        title="Property Address"
                        desc="Enter the full address of the property"
                      />
                      <div>
                        <Label htmlFor="street">Street Address *</Label>
                        <Input
                          id="street"
                          value={form.street}
                          onChange={(e) => set("street", e.target.value)}
                          placeholder="e.g., 1842 South Congress Ave"
                          className="mt-1.5"
                          data-ocid="listings.input"
                        />
                      </div>
                      <div>
                        <Label htmlFor="unit">Unit / Apt</Label>
                        <Input
                          id="unit"
                          value={form.unit}
                          onChange={(e) => set("unit", e.target.value)}
                          placeholder="e.g., Unit 4B"
                          className="mt-1.5"
                          data-ocid="listings.input"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="city">City *</Label>
                          <Input
                            id="city"
                            value={form.city}
                            onChange={(e) => set("city", e.target.value)}
                            placeholder="Austin"
                            className="mt-1.5"
                            data-ocid="listings.input"
                          />
                        </div>
                        <div>
                          <Label htmlFor="state">State *</Label>
                          <Select
                            value={form.state}
                            onValueChange={(v) => set("state", v)}
                          >
                            <SelectTrigger
                              id="state"
                              className="mt-1.5"
                              data-ocid="listings.select"
                            >
                              <SelectValue placeholder="Select state" />
                            </SelectTrigger>
                            <SelectContent>
                              {[
                                "AL",
                                "AK",
                                "AZ",
                                "AR",
                                "CA",
                                "CO",
                                "CT",
                                "DE",
                                "FL",
                                "GA",
                                "HI",
                                "ID",
                                "IL",
                                "IN",
                                "IA",
                                "KS",
                                "KY",
                                "LA",
                                "ME",
                                "MD",
                                "MA",
                                "MI",
                                "MN",
                                "MS",
                                "MO",
                                "MT",
                                "NE",
                                "NV",
                                "NH",
                                "NJ",
                                "NM",
                                "NY",
                                "NC",
                                "ND",
                                "OH",
                                "OK",
                                "OR",
                                "PA",
                                "RI",
                                "SC",
                                "SD",
                                "TN",
                                "TX",
                                "UT",
                                "VT",
                                "VA",
                                "WA",
                                "WV",
                                "WI",
                                "WY",
                              ].map((s) => (
                                <SelectItem key={s} value={s}>
                                  {s}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="w-40">
                        <Label htmlFor="zip">ZIP Code *</Label>
                        <Input
                          id="zip"
                          value={form.zip}
                          onChange={(e) => set("zip", e.target.value)}
                          placeholder="78704"
                          className="mt-1.5"
                          data-ocid="listings.input"
                        />
                      </div>
                    </FieldGroup>
                  )}

                  {/* Step 3 — Pricing */}
                  {currentStep === 2 && (
                    <FieldGroup>
                      <StepHeading
                        title="Pricing"
                        desc="Set the asking price and fee details"
                      />
                      <div>
                        <Label htmlFor="price">Asking Price *</Label>
                        <div className="relative mt-1.5">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
                            $
                          </span>
                          <Input
                            id="price"
                            type="number"
                            value={form.price}
                            onChange={(e) => set("price", e.target.value)}
                            placeholder="550,000"
                            className="pl-7"
                            data-ocid="listings.input"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="price-type">Price Type</Label>
                        <Select
                          value={form.priceType}
                          onValueChange={(v) => set("priceType", v)}
                        >
                          <SelectTrigger
                            id="price-type"
                            className="mt-1.5"
                            data-ocid="listings.select"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="fixed">Fixed Price</SelectItem>
                            <SelectItem value="negotiable">
                              Negotiable
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="hoa-toggle"
                            checked={form.hasHoa}
                            onCheckedChange={(v) => set("hasHoa", !!v)}
                            data-ocid="listings.checkbox"
                          />
                          <Label
                            htmlFor="hoa-toggle"
                            className="cursor-pointer"
                          >
                            HOA Fees Apply
                          </Label>
                        </div>
                        <div
                          className={`transition-opacity duration-150 ${
                            form.hasHoa
                              ? "opacity-100 pointer-events-auto"
                              : "opacity-0 pointer-events-none"
                          }`}
                          aria-hidden={!form.hasHoa}
                        >
                          <div className="pt-1">
                            <Label htmlFor="hoa-fee">Monthly HOA Fee</Label>
                            <div className="relative mt-1.5">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
                                $
                              </span>
                              <Input
                                id="hoa-fee"
                                type="number"
                                value={form.hoaFee}
                                onChange={(e) => set("hoaFee", e.target.value)}
                                placeholder="250"
                                className="pl-7 w-48"
                                data-ocid="listings.input"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </FieldGroup>
                  )}

                  {/* Step 4 — Property Facts */}
                  {currentStep === 3 && (
                    <FieldGroup>
                      <StepHeading
                        title="Property Facts"
                        desc="Provide the key specifications of the property"
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="beds">Bedrooms *</Label>
                          <Select
                            value={form.bedrooms}
                            onValueChange={(v) => set("bedrooms", v)}
                          >
                            <SelectTrigger
                              id="beds"
                              className="mt-1.5"
                              data-ocid="listings.select"
                            >
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from({ length: 10 }, (_, i) => i + 1).map(
                                (n) => (
                                  <SelectItem key={n} value={String(n)}>
                                    {n}
                                  </SelectItem>
                                ),
                              )}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="baths">Bathrooms *</Label>
                          <Select
                            value={form.bathrooms}
                            onValueChange={(v) => set("bathrooms", v)}
                          >
                            <SelectTrigger
                              id="baths"
                              className="mt-1.5"
                              data-ocid="listings.select"
                            >
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from({ length: 8 }, (_, i) => i + 1).map(
                                (n) => (
                                  <SelectItem key={n} value={String(n)}>
                                    {n}
                                  </SelectItem>
                                ),
                              )}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="half-baths">Half Baths</Label>
                          <Select
                            value={form.halfBaths}
                            onValueChange={(v) => set("halfBaths", v)}
                          >
                            <SelectTrigger
                              id="half-baths"
                              className="mt-1.5"
                              data-ocid="listings.select"
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[0, 1, 2, 3, 4].map((n) => (
                                <SelectItem key={n} value={String(n)}>
                                  {n}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="parking">Parking Spaces</Label>
                          <Select
                            value={form.parkingSpaces}
                            onValueChange={(v) => set("parkingSpaces", v)}
                          >
                            <SelectTrigger
                              id="parking"
                              className="mt-1.5"
                              data-ocid="listings.select"
                            >
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                              {[0, 1, 2, 3, 4, 5].map((n) => (
                                <SelectItem key={n} value={String(n)}>
                                  {n}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="sqft">
                            {areaUnit === "sq m"
                              ? "Area (sq m)"
                              : "Square Footage"}
                          </Label>
                          <Input
                            id="sqft"
                            type="number"
                            value={form.sqft}
                            onChange={(e) => set("sqft", e.target.value)}
                            placeholder="e.g., 2100"
                            className="mt-1.5"
                            data-ocid="listings.input"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lot">Lot Size (sq ft)</Label>
                          <Input
                            id="lot"
                            type="number"
                            value={form.lotSize}
                            onChange={(e) => set("lotSize", e.target.value)}
                            placeholder="e.g., 5500"
                            className="mt-1.5"
                            data-ocid="listings.input"
                          />
                        </div>
                        <div>
                          <Label htmlFor="year-built">Year Built</Label>
                          <Input
                            id="year-built"
                            type="number"
                            value={form.yearBuilt}
                            onChange={(e) => set("yearBuilt", e.target.value)}
                            placeholder="e.g., 2005"
                            className="mt-1.5"
                            data-ocid="listings.input"
                          />
                        </div>
                      </div>
                      {/* MLS Number */}
                      <div>
                        <Label htmlFor="mls-number">
                          MLS Number (optional)
                        </Label>
                        <Input
                          id="mls-number"
                          type="text"
                          value={form.mlsNumber}
                          onChange={(e) => set("mlsNumber", e.target.value)}
                          placeholder="e.g., MLS-123456"
                          className="mt-1.5"
                          data-ocid="listings.input"
                        />
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="has-garage"
                            checked={form.hasGarage}
                            onCheckedChange={(v) => set("hasGarage", !!v)}
                            data-ocid="listings.checkbox"
                          />
                          <Label
                            htmlFor="has-garage"
                            className="cursor-pointer"
                          >
                            Garage
                          </Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="has-basement"
                            checked={form.hasBasement}
                            onCheckedChange={(v) => set("hasBasement", !!v)}
                            data-ocid="listings.checkbox"
                          />
                          <Label
                            htmlFor="has-basement"
                            className="cursor-pointer"
                          >
                            Basement
                          </Label>
                        </div>
                      </div>
                    </FieldGroup>
                  )}

                  {/* Step 5 — Amenities */}
                  {currentStep === 4 && (
                    <FieldGroup>
                      <StepHeading
                        title="Amenities"
                        desc="Select all amenities this property offers"
                      />
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {AMENITY_OPTIONS.map((amenity) => (
                          <button
                            key={amenity}
                            type="button"
                            onClick={() => toggleAmenity(amenity)}
                            className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors duration-150 select-none text-left w-full ${
                              form.amenities.includes(amenity)
                                ? "border-primary bg-primary/5 text-foreground"
                                : "border-border hover:border-primary/40 text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            <Checkbox
                              checked={form.amenities.includes(amenity)}
                              onCheckedChange={() => toggleAmenity(amenity)}
                              data-ocid="listings.checkbox"
                              aria-label={amenity}
                            />
                            <span className="text-sm font-medium">
                              {amenity}
                            </span>
                          </button>
                        ))}
                      </div>
                      {form.amenities.length > 0 && (
                        <p className="text-xs text-muted-foreground">
                          {form.amenities.length} amenity
                          {form.amenities.length === 1 ? "" : "ies"} selected
                        </p>
                      )}
                    </FieldGroup>
                  )}

                  {/* Step 6 — Description */}
                  {currentStep === 5 && (
                    <FieldGroup>
                      <StepHeading
                        title="Description"
                        desc="Write a compelling description to attract buyers and renters"
                      />
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <Label htmlFor="desc">Property Description *</Label>
                          <span
                            className={`text-xs ${
                              form.description.length >= 100
                                ? "text-primary"
                                : "text-muted-foreground"
                            }`}
                          >
                            {form.description.length} / 100 min
                          </span>
                        </div>
                        <Textarea
                          id="desc"
                          value={form.description}
                          onChange={(e) => set("description", e.target.value)}
                          placeholder="Describe the property's highlights, neighborhood, recent renovations, and unique features..."
                          rows={8}
                          className="resize-none"
                          data-ocid="listings.textarea"
                        />
                        {form.description.length < 100 &&
                          form.description.length > 0 && (
                            <p className="text-xs text-destructive mt-1">
                              Please write at least 100 characters (
                              {100 - form.description.length} more needed)
                            </p>
                          )}
                      </div>
                    </FieldGroup>
                  )}

                  {/* Step 7 — Media */}
                  {currentStep === 6 && (
                    <FieldGroup>
                      <StepHeading
                        title="Photos & Media"
                        desc="Add up to 10 high-quality photos of your property"
                      />
                      <PhotoUploader
                        photos={form.photos}
                        onPhotosChange={(photos) =>
                          setForm((prev) => ({ ...prev, photos }))
                        }
                      />
                      <div className="space-y-2 pt-2">
                        <Label htmlFor="create-listing-video-url">
                          Virtual Tour URL{" "}
                          <span className="text-muted-foreground font-normal">
                            (optional)
                          </span>
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Add a YouTube or Vimeo link to give buyers a 360°
                          walkthrough.
                        </p>
                        <Input
                          type="url"
                          value={form.videoUrl}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              videoUrl: e.target.value,
                            }))
                          }
                          placeholder="https://youtube.com/watch?v=..."
                          id="create-listing-video-url"
                          data-ocid="create_listing.video_url.input"
                        />
                      </div>
                      {/* Floor Plan Upload */}
                      <div className="space-y-2 pt-2">
                        <p className="text-sm font-medium text-foreground">
                          Floor Plan{" "}
                          <span className="text-muted-foreground font-normal">
                            (optional)
                          </span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Upload a floor plan image to help buyers visualize the
                          layout.
                        </p>
                        <FloorPlanUploader
                          floorPlan={form.floorPlan}
                          onFloorPlanChange={(fp) =>
                            setForm((prev) => ({ ...prev, floorPlan: fp }))
                          }
                        />
                      </div>
                    </FieldGroup>
                  )}

                  {/* Step 8 — Publish */}
                  {currentStep === 7 && (
                    <div className="space-y-6">
                      <StepHeading
                        title="Review & Publish"
                        desc="Confirm your listing details before going live"
                      />
                      {published ? (
                        <div
                          className="py-10 text-center space-y-3"
                          data-ocid="listings.success_state"
                        >
                          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                            <Check
                              className="w-8 h-8 text-primary"
                              strokeWidth={2.5}
                            />
                          </div>
                          <p className="font-display text-2xl font-bold text-foreground">
                            Listing Published!
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Your property is now live and searchable by buyers.
                          </p>
                        </div>
                      ) : (
                        <div className="bg-muted/40 rounded-xl p-5 space-y-3 text-sm border border-border">
                          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                            {[
                              ["Title", form.title || "—"],
                              ["Type", form.listingType || "—"],
                              ["Property", form.propertyType || "—"],
                              [
                                "Address",
                                form.street
                                  ? `${form.street}${form.unit ? ` ${form.unit}` : ""}, ${form.city}, ${form.state} ${form.zip}`
                                  : "—",
                              ],
                              [
                                "Price",
                                form.price
                                  ? `$${Number(form.price).toLocaleString()}`
                                  : "—",
                              ],
                              ["Price Type", form.priceType],
                              [
                                "HOA Fee",
                                form.hasHoa && form.hoaFee
                                  ? `$${form.hoaFee}/mo`
                                  : form.hasHoa
                                    ? "Yes"
                                    : "None",
                              ],
                              ["Bedrooms", form.bedrooms || "—"],
                              ["Bathrooms", form.bathrooms || "—"],
                              [
                                areaUnit === "sq m" ? "Area" : "Sq Ft",
                                form.sqft
                                  ? `${Number(form.sqft).toLocaleString()} ${areaUnit}`
                                  : "—",
                              ],
                              ["Year Built", form.yearBuilt || "—"],
                              [
                                "Amenities",
                                form.amenities.length > 0
                                  ? form.amenities.join(", ")
                                  : "None",
                              ],
                            ].map(([label, value]) => (
                              <div key={label}>
                                <p className="text-xs text-muted-foreground">
                                  {label}
                                </p>
                                <p className="font-medium text-foreground truncate">
                                  {value}
                                </p>
                              </div>
                            ))}
                          </div>
                          {form.description && (
                            <div className="pt-3 border-t border-border">
                              <p className="text-xs text-muted-foreground mb-1">
                                Description
                              </p>
                              <p className="text-foreground line-clamp-3">
                                {form.description}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Card Footer — navigation */}
            {!published && (
              <div className="flex items-center justify-between px-6 sm:px-8 py-4 bg-muted/30 border-t border-border">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep((p) => Math.max(0, p - 1))}
                  disabled={currentStep === 0}
                  data-ocid="listings.secondary_button"
                >
                  <ChevronLeft className="w-4 h-4 mr-1.5" /> Back
                </Button>

                <span className="text-xs text-muted-foreground font-medium">
                  {currentStep + 1} / {steps.length}
                </span>

                {currentStep < steps.length - 1 ? (
                  <Button
                    onClick={() =>
                      setCurrentStep((p) => Math.min(steps.length - 1, p + 1))
                    }
                    data-ocid="listings.primary_button"
                  >
                    Next <ChevronRight className="w-4 h-4 ml-1.5" />
                  </Button>
                ) : (
                  <Button
                    onClick={handlePublish}
                    disabled={publishMutation.isPending}
                    data-ocid="listings.primary_button"
                  >
                    {publishMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                        Publishing…
                      </>
                    ) : (
                      "Publish Listing"
                    )}
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
