import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { MapPin, Search } from "lucide-react";
import { useState } from "react";

interface SearchBarProps {
  placeholder?: string;
  initialValue?: string;
  onSearch?: (query: string) => void;
  size?: "default" | "hero";
  className?: string;
}

export default function SearchBar({
  placeholder = "Search by city, neighborhood, or address",
  initialValue = "",
  onSearch,
  size = "default",
  className = "",
}: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(query);
    } else {
      navigate({ to: "/listings", search: {} });
    }
  };

  const isHero = size === "hero";

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex items-center gap-0 bg-card rounded-xl border border-border shadow-lg-soft overflow-hidden ${
        isHero ? "h-14" : "h-11"
      } ${className}`}
    >
      <div className={"flex items-center gap-2 flex-1 px-4"}>
        <MapPin
          className={`shrink-0 text-muted-foreground ${isHero ? "w-5 h-5" : "w-4 h-4"}`}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className={`flex-1 bg-transparent outline-none text-foreground placeholder:text-muted-foreground ${
            isHero ? "text-base" : "text-sm"
          }`}
          data-ocid="search.search_input"
        />
      </div>
      <Button
        type="submit"
        className={`rounded-none rounded-r-xl h-full px-6 shrink-0 ${isHero ? "text-base" : "text-sm"}`}
        data-ocid="search.submit_button"
      >
        <Search className={`mr-2 ${isHero ? "w-5 h-5" : "w-4 h-4"}`} />
        Search
      </Button>
    </form>
  );
}
