import { FC, useMemo } from "react";
import { m } from "framer-motion";
import { TbMovie } from "react-icons/tb";
import { MdOutlineLiveTv } from "react-icons/md";

import { MovieCard } from "@/common";
import { useMotion } from "@/hooks/useMotion";
import { SortMode } from "./SortControls";

interface DirectingCredit {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  media_type: "movie" | "tv";
  job: string;
  poster_path: string | null;
  release_date?: string;
  first_air_date?: string;
  popularity: number;
  overview: string;
  backdrop_path: string;
}

interface FilmographyGridProps {
  crew: DirectingCredit[];
  sortMode: SortMode;
}

const FilmographyGrid: FC<FilmographyGridProps> = ({ crew, sortMode }) => {
  const { staggerContainer, fadeDown } = useMotion();

  const films = useMemo(() => {
    // Filter to directing credits only and deduplicate by id
    const seen = new Set<number>();
    const directing = crew.filter((c) => {
      if (c.job !== "Director" || seen.has(c.id)) return false;
      seen.add(c.id);
      return true;
    });

    // Sort
    return [...directing].sort((a, b) => {
      if (sortMode === "popularity") {
        return b.popularity - a.popularity;
      }
      // Chronological — newest first
      const dateA = a.release_date || a.first_air_date || "";
      const dateB = b.release_date || b.first_air_date || "";
      return dateB.localeCompare(dateA);
    });
  }, [crew, sortMode]);

  if (films.length === 0) {
    return (
      <p className="dark:text-gray-400 text-gray-600 text-center py-12">
        No directing credits found.
      </p>
    );
  }

  return (
    <m.div
      variants={staggerContainer(0.05, 0.2)}
      initial="hidden"
      animate="show"
      className="grid grid-cols-[repeat(auto-fill,170px)] justify-center gap-x-4 gap-y-6"
    >
      {films.map((film) => (
        <m.div key={`${film.media_type}-${film.id}`} variants={fadeDown} className="relative">
          <div className="absolute top-1.5 left-1.5 z-10 flex items-center gap-0.5 rounded-md bg-black/60 px-1.5 py-0.5 text-white text-xs backdrop-blur-sm">
            {film.media_type === "tv" ? (
              <MdOutlineLiveTv size={14} />
            ) : (
              <TbMovie size={14} />
            )}
          </div>
          <MovieCard
            movie={{
              id: String(film.id),
              poster_path: film.poster_path || "",
              original_title: film.title || "",
              name: film.name || "",
              overview: film.overview || "",
              backdrop_path: film.backdrop_path || "",
            }}
            category={film.media_type}
          />
        </m.div>
      ))}
    </m.div>
  );
};

export default FilmographyGrid;
