import { useState, useEffect, useCallback } from "react";
import { FiLoader } from "react-icons/fi";

import { SkelatonLoader } from "@/common";
import { DirectorCard, DirectorSearch } from "./components";
import { useSearchDirectorsQuery } from "@/services/TMDB";
import { smallMaxWidth } from "@/styles";
import bgImg from "@/assets/images/footer-bg.webp";

interface PersonResult {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  known_for: Array<{ title?: string; name?: string }>;
}

const Directors = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [directors, setDirectors] = useState<PersonResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const { data, isLoading, isFetching } = useSearchDirectorsQuery(
    { query: searchQuery, page },
    { skip: !searchQuery }
  );

  useEffect(() => {
    document.title = "Directors — tMovies";
    return () => {
      document.title = "tMovies";
    };
  }, []);

  useEffect(() => {
    if (isLoading || isFetching || !data?.results) return;

    // Filter to people known for directing
    const filtered = (data.results as PersonResult[]).filter(
      (p) => p.known_for_department === "Directing"
    );

    if (page > 1) {
      setDirectors((prev) => [...prev, ...filtered]);
    } else {
      setDirectors(filtered);
    }
  }, [data, isLoading, isFetching, page]);

  const handleSearch = useCallback((query: string) => {
    setPage(1);
    setSearchQuery(query);
    setHasSearched(true);
  }, []);

  const totalPages = data?.total_pages || 1;

  return (
    <>
      {/* Header */}
      <div
        style={{
          backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.075), rgba(0,0,0,0.075)), url(${bgImg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        className="lg:h-[140px] md:h-[132px] sm:h-[114px] h-[96px] relative"
      >
        <h2 className="text-white font-nunito capitalize font-semibold md:text-xl sm:text-lg absolute md:top-[70%] sm:top-[65%] xs:top-[60%] top-[57.75%] left-1/2 -translate-x-1/2">
          Directors
        </h2>
      </div>

      <section className={`${smallMaxWidth}`}>
        <DirectorSearch onSearch={handleSearch} />

        {/* Empty state */}
        {!hasSearched && (
          <p className="dark:text-gray-400 text-gray-500 text-center py-12 sm:text-base text-sm">
            Search for a director to explore their filmography.
          </p>
        )}

        {/* Loading skeleton on first search */}
        {isLoading && hasSearched ? (
          <SkelatonLoader isMoviesSliderLoader={false} />
        ) : (
          <>
            {/* No results */}
            {hasSearched && !isLoading && directors.length === 0 && (
              <p className="dark:text-gray-400 text-gray-500 text-center py-12 sm:text-base text-sm">
                No directors found for &ldquo;{searchQuery}&rdquo;.
              </p>
            )}

            {/* Results grid */}
            {directors.length > 0 && (
              <div className="grid grid-cols-[repeat(auto-fill,170px)] justify-center xs:gap-4 gap-[14px]">
                {directors.map((director) => (
                  <div
                    key={director.id}
                    className="lg:mb-6 md:mb-5 sm:mb-4 mb-[10px]"
                  >
                    <DirectorCard
                      id={director.id}
                      name={director.name}
                      profilePath={director.profile_path}
                      knownFor={director.known_for}
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Load more / fetching spinner */}
        {hasSearched && directors.length > 0 && (
          <>
            {isFetching && !isLoading ? (
              <div className="my-4">
                <FiLoader className="mx-auto dark:text-gray-300 w-5 h-5 animate-spin" />
              </div>
            ) : (
              page < totalPages && (
                <div className="w-full flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={isFetching}
                    className="sm:py-2 xs:py-[6px] py-1 sm:px-4 xs:px-3 px-[10.75px] bg-[#ff0000] text-gray-50 rounded-full md:text-[15.25px] sm:text-[14.75px] xs:text-[14px] text-[12.75px] shadow-md hover:-translate-y-1 transition-all duration-300 font-medium font-nunito my-4"
                  >
                    Load more
                  </button>
                </div>
              )
            )}
          </>
        )}
      </section>
    </>
  );
};

export default Directors;
