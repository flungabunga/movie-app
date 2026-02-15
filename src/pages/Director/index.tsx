import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { Loader, Error } from "@/common";
import { DirectorHeader, FilmographyGrid, SortControls } from "./components";
import { SortMode } from "./components/SortControls";

import { useGetDirectorQuery } from "@/services/TMDB";
import { maxWidth } from "@/styles";

const Director = () => {
  const { id } = useParams();
  const [sortMode, setSortMode] = useState<SortMode>("date");

  const {
    data: director,
    isLoading,
    isFetching,
    isError,
  } = useGetDirectorQuery(Number(id));

  useEffect(() => {
    document.title = director?.name && !isLoading ? director.name : "tMovies";
    return () => {
      document.title = "tMovies";
    };
  }, [director?.name, isLoading]);

  if (isLoading || isFetching) {
    return <Loader />;
  }

  if (isError) {
    return <Error error="Something went wrong!" />;
  }

  const {
    name,
    biography,
    birthday,
    deathday,
    place_of_birth: placeOfBirth,
    profile_path: profilePath,
    combined_credits: combinedCredits,
  } = director;

  return (
    <>
      {/* Header section with dark gradient background */}
      <section className="w-full dark:bg-black bg-mainColor">
        <div
          className={`${maxWidth} lg:py-36 sm:py-[136px] sm:pb-28 xs:py-28 xs:pb-12 pt-24 pb-8`}
        >
          <DirectorHeader
            name={name}
            biography={biography}
            birthday={birthday}
            deathday={deathday}
            placeOfBirth={placeOfBirth}
            profilePath={profilePath}
          />
        </div>
      </section>

      {/* Filmography section */}
      <section className={`${maxWidth} py-8`}>
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h3 className="text-secColor font-bold md:text-xl sm:text-lg text-base">
            Filmography
          </h3>
          <SortControls active={sortMode} onChange={setSortMode} />
        </div>

        <FilmographyGrid
          crew={combinedCredits?.crew || []}
          sortMode={sortMode}
        />
      </section>
    </>
  );
};

export default Director;
