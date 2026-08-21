import type { PropertyListing } from "@/backend";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { queryKeys } from "../../lib/queryKeys";

type EditForm = {
  title: string;
  price: string;
  description: string;
  status: string;
  listingType: string;
  bedrooms: string;
  bathrooms: string;
  squareFeet: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  amenities: string;
  features: string;
  videoUrl: string;
  yearBuilt: string;
  lotSizeSqft: string;
  parkingSpaces: string;
  hoaFeeMonthly: string;
  mlsNumber: string;
};

const initialForm: EditForm = {
  title: "",
  price: "",
  description: "",
  status: "active",
  listingType: "sale",
  bedrooms: "",
  bathrooms: "",
  squareFeet: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  amenities: "",
  features: "",
  videoUrl: "",
  yearBuilt: "",
  lotSizeSqft: "",
  parkingSpaces: "",
  hoaFeeMonthly: "",
  mlsNumber: "",
};

export default function EditListingPage() {
  const { id } = useParams({
    from: "/agent-guard/console-layout/agent/listings/edit/$id",
  });
  const navigate = useNavigate();
  const { actor, isFetching } = useActor();
  const [form, setForm] = useState<EditForm>(initialForm);
  const [originalListing, setOriginalListing] =
    useState<PropertyListing | null>(null);

  const { isLoading, data: listingData } = useQuery<PropertyListing>({
    queryKey: queryKeys.listings.byId(id),
    queryFn: async () => {
      if (!actor) throw new Error("Not connected");
      const listing = await actor.getPropertyListing(BigInt(id));
      return listing;
    },
    enabled: !!actor && !isFetching,
  } as any);

  useEffect(() => {
    if (!listingData) return;
    const listing = listingData;
    setOriginalListing(listing);
    setForm({
      title: listing.title,
      price: Number(listing.price).toString(),
      description: listing.description,
      status: listing.status as string,
      listingType: listing.listingType as string,
      bedrooms: Number(listing.bedrooms).toString(),
      bathrooms: Number(listing.bathrooms).toString(),
      squareFeet: Number(listing.squareFeet).toString(),
      street: listing.address?.street ?? "",
      city: listing.address?.city ?? "",
      state: listing.address?.state ?? "",
      zip: listing.address?.zip ?? "",
      amenities: listing.amenities?.join(", ") ?? "",
      features: listing.features?.join(", ") ?? "",
      videoUrl: listing.videoUrl ?? "",
      yearBuilt:
        listing.yearBuilt !== undefined
          ? Number(listing.yearBuilt).toString()
          : "",
      lotSizeSqft:
        listing.lotSizeSqft !== undefined
          ? Number(listing.lotSizeSqft).toString()
          : "",
      parkingSpaces:
        listing.parkingSpaces !== undefined
          ? Number(listing.parkingSpaces).toString()
          : "",
      hoaFeeMonthly:
        listing.hoaFeeMonthly !== undefined
          ? Number(listing.hoaFeeMonthly).toString()
          : "",
      mlsNumber: listing.mlsNumber ?? "",
    });
  }, [listingData]);

  const updateMutation = useMutation({
    mutationFn: async (updated: EditForm) => {
      if (!actor || !originalListing) throw new Error("Not connected");
      const updatedListing: PropertyListing = {
        ...originalListing,
        title: updated.title,
        price: BigInt(Number(updated.price) || 0),
        description: updated.description,
        status: updated.status as any,
        listingType: updated.listingType as any,
        bedrooms: BigInt(Number(updated.bedrooms) || 0),
        bathrooms: BigInt(Number(updated.bathrooms) || 0),
        squareFeet: BigInt(Number(updated.squareFeet) || 0),
        address: {
          ...originalListing.address,
          street: updated.street,
          city: updated.city,
          state: updated.state,
          zip: updated.zip,
        },
        amenities: updated.amenities
          ? updated.amenities
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
        features: updated.features
          ? updated.features
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
        videoUrl: updated.videoUrl || undefined,
        yearBuilt: updated.yearBuilt
          ? BigInt(Number(updated.yearBuilt))
          : undefined,
        lotSizeSqft: updated.lotSizeSqft
          ? BigInt(Number(updated.lotSizeSqft))
          : undefined,
        parkingSpaces: updated.parkingSpaces
          ? BigInt(Number(updated.parkingSpaces))
          : undefined,
        hoaFeeMonthly: updated.hoaFeeMonthly
          ? BigInt(Number(updated.hoaFeeMonthly))
          : undefined,
        mlsNumber: updated.mlsNumber || undefined,
      };
      await actor.updatePropertyListing(BigInt(id), updatedListing);
    },
    onSuccess: () => {
      toast.success("Listing updated successfully");
      navigate({ to: "/agent/listings" });
    },
    onError: () => toast.error("Failed to update listing"),
  });

  function handleChange(field: keyof EditForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateMutation.mutate(form);
  }

  if (isLoading || isFetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate({ to: "/agent/listings" })}
          className="text-muted-foreground"
          data-ocid="edit-listing.cancel_button"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Edit Listing
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Update the details for this property
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-card border border-border rounded-xl p-6 space-y-6 card-shadow"
        data-ocid="edit-listing.panel"
      >
        {/* Basic Info */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Basic Info
          </h2>
          <div className="space-y-3">
            <div>
              <Label htmlFor="title">Listing Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="e.g. Elegant Downtown Condo with City Views"
                required
                data-ocid="edit-listing.title.input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="listingType">Listing Type</Label>
                <Select
                  value={form.listingType}
                  onValueChange={(v) => handleChange("listingType", v)}
                >
                  <SelectTrigger
                    id="listingType"
                    data-ocid="edit-listing.type.select"
                  >
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sale">For Sale</SelectItem>
                    <SelectItem value="rent">For Rent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => handleChange("status", v)}
                >
                  <SelectTrigger
                    id="status"
                    data-ocid="edit-listing.status.select"
                  >
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Under Contract</SelectItem>
                    <SelectItem value="sold">Sold</SelectItem>
                    <SelectItem value="rented">Rented</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="price">Price ($)</Label>
              <Input
                id="price"
                type="number"
                value={form.price}
                onChange={(e) => handleChange("price", e.target.value)}
                placeholder="e.g. 750000"
                required
                data-ocid="edit-listing.price.input"
              />
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Address
          </h2>
          <div className="space-y-3">
            <div>
              <Label htmlFor="street">Street</Label>
              <Input
                id="street"
                value={form.street}
                onChange={(e) => handleChange("street", e.target.value)}
                placeholder="e.g. 123 Main St"
                data-ocid="edit-listing.street.input"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={form.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  placeholder="City"
                  data-ocid="edit-listing.city.input"
                />
              </div>
              <div>
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  value={form.state}
                  onChange={(e) => handleChange("state", e.target.value)}
                  placeholder="CA"
                  data-ocid="edit-listing.state.input"
                />
              </div>
              <div>
                <Label htmlFor="zip">Zip</Label>
                <Input
                  id="zip"
                  value={form.zip}
                  onChange={(e) => handleChange("zip", e.target.value)}
                  placeholder="90210"
                  data-ocid="edit-listing.zip.input"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Property Details */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Property Details
          </h2>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="bedrooms">Bedrooms</Label>
              <Input
                id="bedrooms"
                type="number"
                value={form.bedrooms}
                onChange={(e) => handleChange("bedrooms", e.target.value)}
                placeholder="3"
                data-ocid="edit-listing.bedrooms.input"
              />
            </div>
            <div>
              <Label htmlFor="bathrooms">Bathrooms</Label>
              <Input
                id="bathrooms"
                type="number"
                value={form.bathrooms}
                onChange={(e) => handleChange("bathrooms", e.target.value)}
                placeholder="2"
                data-ocid="edit-listing.bathrooms.input"
              />
            </div>
            <div>
              <Label htmlFor="squareFeet">Sq Ft</Label>
              <Input
                id="squareFeet"
                type="number"
                value={form.squareFeet}
                onChange={(e) => handleChange("squareFeet", e.target.value)}
                placeholder="1500"
                data-ocid="edit-listing.sqft.input"
              />
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={form.description}
            onChange={(e) => handleChange("description", e.target.value)}
            placeholder="Describe the property..."
            rows={4}
            data-ocid="edit-listing.description.textarea"
          />
        </div>

        {/* Amenities & Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="amenities">Amenities (comma-separated)</Label>
            <Input
              id="amenities"
              value={form.amenities}
              onChange={(e) => handleChange("amenities", e.target.value)}
              placeholder="Pool, Gym, Parking"
              data-ocid="edit-listing.amenities.input"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="features">Features (comma-separated)</Label>
            <Input
              id="features"
              value={form.features}
              onChange={(e) => handleChange("features", e.target.value)}
              placeholder="Hardwood Floors, Fireplace"
              data-ocid="edit-listing.features.input"
            />
          </div>
        </div>

        {/* Additional Details */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Additional Details
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="yearBuilt">Year Built</Label>
              <Input
                id="yearBuilt"
                type="number"
                value={form.yearBuilt}
                onChange={(e) => handleChange("yearBuilt", e.target.value)}
                placeholder="e.g. 2005"
                data-ocid="edit-listing.yearbuilt"
              />
            </div>
            <div>
              <Label htmlFor="parkingSpaces">Parking Spaces</Label>
              <Input
                id="parkingSpaces"
                type="number"
                min="0"
                max="10"
                value={form.parkingSpaces}
                onChange={(e) => handleChange("parkingSpaces", e.target.value)}
                placeholder="e.g. 2"
                data-ocid="edit-listing.parking"
              />
            </div>
            <div>
              <Label htmlFor="lotSizeSqft">Lot Size (sq ft)</Label>
              <Input
                id="lotSizeSqft"
                type="number"
                value={form.lotSizeSqft}
                onChange={(e) => handleChange("lotSizeSqft", e.target.value)}
                placeholder="e.g. 6500"
                data-ocid="edit-listing.lotsize"
              />
            </div>
            <div>
              <Label htmlFor="hoaFeeMonthly">HOA Fee ($/mo, 0 if none)</Label>
              <Input
                id="hoaFeeMonthly"
                type="number"
                min="0"
                value={form.hoaFeeMonthly}
                onChange={(e) => handleChange("hoaFeeMonthly", e.target.value)}
                placeholder="e.g. 250"
                data-ocid="edit-listing.hoa"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="mlsNumber">MLS Number (optional)</Label>
            <Input
              id="mlsNumber"
              value={form.mlsNumber}
              onChange={(e) => handleChange("mlsNumber", e.target.value)}
              placeholder="e.g. MLS-123456"
              data-ocid="edit-listing.mls.input"
            />
          </div>
        </div>

        {/* Video URL */}
        <div className="space-y-2">
          <Label htmlFor="videoUrl">Virtual Tour URL (optional)</Label>
          <Input
            id="videoUrl"
            value={form.videoUrl}
            onChange={(e) => handleChange("videoUrl", e.target.value)}
            placeholder="https://youtube.com/..."
            data-ocid="edit-listing.video-url.input"
          />
        </div>

        {/* Inline feedback */}
        {updateMutation.isSuccess && (
          <Alert className="border-green-500/30 bg-green-500/5">
            <AlertTitle className="text-green-700">Listing updated</AlertTitle>
            <AlertDescription className="text-green-700/80">
              Your changes have been saved successfully.
            </AlertDescription>
          </Alert>
        )}
        {updateMutation.isError && (
          <Alert variant="destructive">
            <AlertTitle>Failed to update</AlertTitle>
            <AlertDescription>
              Something went wrong. Please try again.
            </AlertDescription>
          </Alert>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate({ to: "/agent/listings" })}
            data-ocid="edit-listing.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={updateMutation.isPending}
            data-ocid="edit-listing.save_button"
          >
            {updateMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
