import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { isFiltersActive } from "@/utils/filterUtils";
import { ChevronDown, X } from "lucide-react";
import { useState } from "react";
// FilterState is defined here and re-exported (FilterPanel.tsx has been deprecated)
export interface FilterState {
  listingType: "all" | "sale" | "rent";
  propertyTypes: string[];
  priceMin: string;
  priceMax: string;
  bedrooms: string;
  bathrooms: string;
  sqftMin: string;
  sqftMax: string;
  // Extended filters
  yearBuiltMin: string;
  yearBuiltMax: string;
  parking: string;
  keywords: string;
  amenities: string[];
  hasHOA: boolean | null;
  priceReduced: boolean;
  daysOnMarket: string;
  schoolDistrict: string;
  openHouseOnly: boolean;
}

interface FilterBarProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onReset: () => void;
}

const propertyTypeOptions = [
  { value: "house", label: "House" },
  { value: "condo", label: "Condo" },
  { value: "apartment", label: "Apartment" },
  { value: "townhouse", label: "Townhouse" },
  { value: "land", label: "Land" },
  { value: "commercial", label: "Commercial" },
];

const bedroomOptions = ["Any", "1+", "2+", "3+", "4+"];
const bathroomOptions = ["Any", "1+", "2+", "3+"];
const parkingOptions = ["Any", "1+", "2+", "3+"];
const domOptions = [
  { label: "Any", value: "any" },
  { label: "<7 days", value: "7" },
  { label: "<30 days", value: "30" },
  { label: "<90 days", value: "90" },
];
const amenityOptions = [
  { value: "pool", label: "Pool" },
  { value: "garage", label: "Garage" },
  { value: "waterfront", label: "Waterfront" },
  { value: "pet_friendly", label: "Pet Friendly" },
];

const pricePresets: Array<{
  label: string;
  min: string;
  max: string;
}> = [
  { label: "Under $500K", min: "", max: "500000" },
  { label: "$500K–$1M", min: "500000", max: "1000000" },
  { label: "$1M–$2M", min: "1000000", max: "2000000" },
  { label: "$2M+", min: "2000000", max: "" },
];

function PillButton({
  label,
  active,
  onClick,
  "data-ocid": dataOcid,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  "data-ocid"?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-ocid={dataOcid}
      className={cn(
        "h-8 px-3.5 rounded-full text-sm font-medium border transition-all duration-150 whitespace-nowrap",
        active
          ? "bg-primary text-primary-foreground border-primary shadow-sm"
          : "bg-background text-muted-foreground border-input hover:border-primary/60 hover:text-foreground hover:bg-muted/40",
      )}
    >
      {label}
    </button>
  );
}

function FilterDropdown({
  label,
  activeCount,
  children,
  wide,
  "data-ocid": dataOcid,
}: {
  label: string;
  activeCount: number;
  children: React.ReactNode;
  wide?: boolean;
  "data-ocid"?: string;
}) {
  const [open, setOpen] = useState(false);
  const isActive = activeCount > 0;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-ocid={dataOcid}
          className={cn(
            "h-9 px-3.5 rounded-full text-sm font-medium border flex items-center gap-1.5 transition-all duration-150 whitespace-nowrap",
            isActive
              ? "bg-primary/8 text-primary border-primary/50 hover:bg-primary/12"
              : open
                ? "bg-muted text-foreground border-border"
                : "bg-background text-foreground border-input hover:border-primary/50 hover:bg-muted/40",
          )}
        >
          {label}
          {isActive && (
            <span className="w-4 h-4 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center leading-none shrink-0">
              {activeCount}
            </span>
          )}
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 text-muted-foreground transition-transform duration-150",
              open && "rotate-180",
            )}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          "p-4 shadow-lg border-border",
          wide ? "w-full max-w-xl" : "w-80",
        )}
        align="start"
        sideOffset={8}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}

export default function FilterBar({
  filters,
  onChange,
  onReset,
}: FilterBarProps) {
  const update = (patch: Partial<FilterState>) =>
    onChange({ ...filters, ...patch });

  const togglePropertyType = (value: string) => {
    const types = filters.propertyTypes.includes(value)
      ? filters.propertyTypes.filter((t) => t !== value)
      : [...filters.propertyTypes, value];
    update({ propertyTypes: types });
  };

  const toggleAmenity = (value: string) => {
    const amenities = filters.amenities.includes(value)
      ? filters.amenities.filter((a) => a !== value)
      : [...filters.amenities, value];
    update({ amenities });
  };

  // Active counts per dropdown
  const priceActiveCount =
    (filters.priceMin !== "" ? 1 : 0) + (filters.priceMax !== "" ? 1 : 0);
  const bedsBathsActiveCount =
    (filters.bedrooms !== "Any" ? 1 : 0) +
    (filters.bathrooms !== "Any" ? 1 : 0);
  const homeTypeActiveCount = filters.propertyTypes.length;
  const moreFiltersActiveCount =
    (filters.sqftMin !== "" ? 1 : 0) +
    (filters.sqftMax !== "" ? 1 : 0) +
    (filters.yearBuiltMin !== "" ? 1 : 0) +
    (filters.yearBuiltMax !== "" ? 1 : 0) +
    (filters.parking !== "Any" ? 1 : 0) +
    filters.amenities.length +
    (filters.hasHOA !== null ? 1 : 0) +
    (filters.priceReduced ? 1 : 0) +
    (filters.daysOnMarket !== "any" ? 1 : 0) +
    (filters.keywords !== "" ? 1 : 0) +
    (filters.schoolDistrict !== "" ? 1 : 0) +
    (filters.openHouseOnly ? 1 : 0);

  const anyActive = isFiltersActive(filters);

  const isPricePresetActive = (preset: (typeof pricePresets)[0]) =>
    filters.priceMin === preset.min && filters.priceMax === preset.max;

  return (
    <div className="relative">
      {/* Scrollable filter strip */}
      <div className="flex items-center justify-between gap-3 overflow-x-auto scrollbar-hide">
        {/* Left group: listing type pills */}
        <div
          className="flex items-center gap-1.5 shrink-0"
          data-ocid="filter.listingtype.toggle"
        >
          {(["all", "sale", "rent"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => update({ listingType: type })}
              className={cn(
                "h-9 px-4 rounded-full text-sm font-medium border transition-all duration-150 whitespace-nowrap",
                filters.listingType === type
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-background text-muted-foreground border-input hover:border-primary/50 hover:text-foreground hover:bg-muted/40",
              )}
              data-ocid={`filter.listingtype.${type}.toggle`}
            >
              {type === "all"
                ? "All"
                : type === "sale"
                  ? "For Sale"
                  : "For Rent"}
            </button>
          ))}
        </div>

        {/* Middle group: filter dropdowns */}
        <div className="flex items-center gap-2 min-w-0 flex-1 overflow-x-auto scrollbar-hide">
          <FilterDropdown
            label="Price"
            activeCount={priceActiveCount}
            data-ocid="filter.price.button"
          >
            <div className="space-y-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Price Range
              </p>
              <div className="flex gap-2 items-center">
                <Input
                  placeholder="Min price"
                  value={filters.priceMin}
                  onChange={(e) => update({ priceMin: e.target.value })}
                  className="text-sm h-9"
                  data-ocid="filter.price.min.input"
                />
                <span className="text-muted-foreground shrink-0">–</span>
                <Input
                  placeholder="Max price"
                  value={filters.priceMax}
                  onChange={(e) => update({ priceMax: e.target.value })}
                  className="text-sm h-9"
                  data-ocid="filter.price.max.input"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {pricePresets.map((preset) => (
                  <PillButton
                    key={preset.label}
                    label={preset.label}
                    active={isPricePresetActive(preset)}
                    onClick={() =>
                      update({ priceMin: preset.min, priceMax: preset.max })
                    }
                  />
                ))}
              </div>
            </div>
          </FilterDropdown>

          {/* Beds & Baths */}
          <FilterDropdown
            label="Beds & Baths"
            activeCount={bedsBathsActiveCount}
            data-ocid="filter.bedsbaths.button"
          >
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">
                  Bedrooms
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {bedroomOptions.map((opt) => (
                    <PillButton
                      key={opt}
                      label={opt}
                      active={filters.bedrooms === opt}
                      onClick={() => update({ bedrooms: opt })}
                      data-ocid="filter.bedrooms.toggle"
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">
                  Bathrooms
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {bathroomOptions.map((opt) => (
                    <PillButton
                      key={opt}
                      label={opt}
                      active={filters.bathrooms === opt}
                      onClick={() => update({ bathrooms: opt })}
                      data-ocid="filter.bathrooms.toggle"
                    />
                  ))}
                </div>
              </div>
            </div>
          </FilterDropdown>

          {/* Home Type */}
          <FilterDropdown
            label="Home Type"
            activeCount={homeTypeActiveCount}
            data-ocid="filter.hometype.button"
          >
            <div className="space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Property Type
              </p>
              {propertyTypeOptions.map((opt) => (
                <div key={opt.value} className="flex items-center gap-2.5">
                  <Checkbox
                    id={`ft-${opt.value}`}
                    checked={filters.propertyTypes.includes(opt.value)}
                    onCheckedChange={() => togglePropertyType(opt.value)}
                    data-ocid="filter.propertytype.checkbox"
                  />
                  <Label
                    htmlFor={`ft-${opt.value}`}
                    className="text-sm cursor-pointer"
                  >
                    {opt.label}
                  </Label>
                </div>
              ))}
            </div>
          </FilterDropdown>

          {/* More Filters */}
          <FilterDropdown
            label="More Filters"
            activeCount={moreFiltersActiveCount}
            wide
            data-ocid="filter.more.button"
          >
            <div className="space-y-5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                More Filters
              </p>

              {/* Sqft */}
              <div>
                <p className="text-xs font-medium text-foreground mb-2">
                  Square Footage
                </p>
                <div className="flex gap-2 items-center">
                  <Input
                    placeholder="Min sqft"
                    value={filters.sqftMin}
                    onChange={(e) => update({ sqftMin: e.target.value })}
                    className="text-sm h-9"
                    data-ocid="filter.sqft.min.input"
                  />
                  <span className="text-muted-foreground shrink-0">–</span>
                  <Input
                    placeholder="Max sqft"
                    value={filters.sqftMax}
                    onChange={(e) => update({ sqftMax: e.target.value })}
                    className="text-sm h-9"
                    data-ocid="filter.sqft.max.input"
                  />
                </div>
              </div>

              {/* Two-col grid for remaining */}
              <div className="grid grid-cols-2 gap-5">
                {/* Year Built */}
                <div>
                  <p className="text-xs font-medium text-foreground mb-2">
                    Year Built
                  </p>
                  <div className="flex gap-1.5 items-center">
                    <Input
                      placeholder="From"
                      value={filters.yearBuiltMin}
                      onChange={(e) => update({ yearBuiltMin: e.target.value })}
                      className="text-sm h-9"
                      data-ocid="filter.yearbuild.min.input"
                    />
                    <span className="text-muted-foreground shrink-0 text-xs">
                      –
                    </span>
                    <Input
                      placeholder="To"
                      value={filters.yearBuiltMax}
                      onChange={(e) => update({ yearBuiltMax: e.target.value })}
                      className="text-sm h-9"
                      data-ocid="filter.yearbuild.max.input"
                    />
                  </div>
                </div>

                {/* Parking */}
                <div>
                  <p className="text-xs font-medium text-foreground mb-2">
                    Parking Spaces
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {parkingOptions.map((opt) => (
                      <PillButton
                        key={opt}
                        label={opt}
                        active={filters.parking === opt}
                        onClick={() => update({ parking: opt })}
                        data-ocid="filter.parking.toggle"
                      />
                    ))}
                  </div>
                </div>

                {/* Days on Market */}
                <div>
                  <p className="text-xs font-medium text-foreground mb-2">
                    Days on Market
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {domOptions.map((opt) => (
                      <PillButton
                        key={opt.value}
                        label={opt.label}
                        active={filters.daysOnMarket === opt.value}
                        onClick={() => update({ daysOnMarket: opt.value })}
                        data-ocid="filter.dom.toggle"
                      />
                    ))}
                  </div>
                </div>

                {/* Toggles */}
                <div className="space-y-3">
                  <p className="text-xs font-medium text-foreground mb-2">
                    Status
                  </p>
                  <div className="flex items-center gap-2.5">
                    <Switch
                      id="price-reduced"
                      checked={filters.priceReduced}
                      onCheckedChange={(v) => update({ priceReduced: v })}
                      data-ocid="filter.pricereduced.switch"
                    />
                    <Label
                      htmlFor="price-reduced"
                      className="text-sm cursor-pointer"
                    >
                      Price Reduced
                    </Label>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Switch
                      id="has-hoa"
                      checked={filters.hasHOA === true}
                      onCheckedChange={(v) =>
                        update({ hasHOA: v ? true : null })
                      }
                      data-ocid="filter.hoa.switch"
                    />
                    <Label htmlFor="has-hoa" className="text-sm cursor-pointer">
                      Has HOA
                    </Label>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Switch
                      id="open-house-only"
                      checked={filters.openHouseOnly}
                      onCheckedChange={(v) => update({ openHouseOnly: v })}
                      data-ocid="filter.openhouse.switch"
                    />
                    <Label
                      htmlFor="open-house-only"
                      className="text-sm cursor-pointer"
                    >
                      Open House Only
                    </Label>
                  </div>
                </div>
              </div>

              {/* Amenities */}
              <div>
                <p className="text-xs font-medium text-foreground mb-2.5">
                  Amenities
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {amenityOptions.map((opt) => (
                    <div key={opt.value} className="flex items-center gap-2">
                      <Checkbox
                        id={`am-${opt.value}`}
                        checked={filters.amenities.includes(opt.value)}
                        onCheckedChange={() => toggleAmenity(opt.value)}
                        data-ocid="filter.amenity.checkbox"
                      />
                      <Label
                        htmlFor={`am-${opt.value}`}
                        className="text-sm cursor-pointer"
                      >
                        {opt.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Keywords */}
              <div>
                <p className="text-xs font-medium text-foreground mb-2">
                  Keywords
                </p>
                <Input
                  placeholder='e.g. "pool", "renovated", "open plan"'
                  value={filters.keywords}
                  onChange={(e) => update({ keywords: e.target.value })}
                  className="text-sm h-9"
                  data-ocid="filter.keywords.input"
                />
              </div>

              {/* School District */}
              <div>
                <p className="text-xs font-medium text-foreground mb-2">
                  School District
                </p>
                <Input
                  placeholder="e.g. Austin ISD"
                  value={filters.schoolDistrict}
                  onChange={(e) => update({ schoolDistrict: e.target.value })}
                  className="text-sm h-9"
                  data-ocid="filter.schooldistrict.input"
                />
              </div>
            </div>
          </FilterDropdown>
        </div>

        {/* Right group: clear all — only when filters are active, styled as quiet destructive link */}
        {anyActive && (
          <div className="shrink-0">
            <button
              type="button"
              onClick={onReset}
              className="h-9 px-3 text-sm text-muted-foreground hover:text-destructive hover:underline underline-offset-2 flex items-center gap-1.5 transition-colors whitespace-nowrap"
              data-ocid="filter.clear.button"
            >
              <X className="w-3.5 h-3.5" />
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Right-edge fade — only on overflow/mobile; hidden on wider viewports where no scrollbar appears */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-full w-10 bg-gradient-to-l from-background to-transparent md:hidden"
      />
    </div>
  );
}
