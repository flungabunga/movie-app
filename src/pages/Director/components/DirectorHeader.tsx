import { FC, useState } from "react";
import { m } from "framer-motion";

import Image from "@/common/Image";
import { useMotion } from "@/hooks/useMotion";
import { mainHeading, paragraph } from "@/styles";
import { cn } from "@/utils/helper";

interface DirectorHeaderProps {
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  placeOfBirth: string | null;
  profilePath: string | null;
}

const DirectorHeader: FC<DirectorHeaderProps> = ({
  name,
  biography,
  birthday,
  deathday,
  placeOfBirth,
  profilePath,
}) => {
  const [showFullBio, setShowFullBio] = useState(false);
  const { fadeDown, staggerContainer, zoomIn } = useMotion();

  const bio = biography || "No biography available.";
  const truncated = bio.length > 400;

  return (
    <div className="flex flex-row lg:gap-12 md:gap-10 gap-8 justify-center">
      {/* Profile photo — desktop only */}
      <div className="md:block hidden">
        <m.div
          variants={zoomIn(0.6, 0.8)}
          initial="hidden"
          animate="show"
          className="h-[380px] w-[254px]"
        >
          {profilePath ? (
            <Image
              width={254}
              height={380}
              src={`https://image.tmdb.org/t/p/original/${profilePath}`}
              alt={name}
              className="object-cover rounded-xl shadow-lg"
            />
          ) : (
            <div className="w-full h-full rounded-xl bg-[#2a2a2a] flex items-center justify-center">
              <span className="text-gray-500 text-6xl font-bold">
                {name.charAt(0)}
              </span>
            </div>
          )}
        </m.div>
      </div>

      {/* Info */}
      <m.div
        variants={staggerContainer(0.2, 0.4)}
        initial="hidden"
        animate="show"
        className="text-gray-300 sm:max-w-[80vw] max-w-[90vw] md:max-w-[520px] font-nunito flex flex-col lg:gap-5 sm:gap-4 xs:gap-[14px] gap-3 mb-8 flex-1 will-change-transform motion-reduce:transform-none"
      >
        <m.h2
          variants={fadeDown}
          className={cn(
            mainHeading,
            "md:max-w-[420px] will-change-transform motion-reduce:transform-none"
          )}
        >
          {name}
        </m.h2>

        {/* Metadata line */}
        <m.div
          variants={fadeDown}
          className="flex flex-wrap gap-x-4 gap-y-1 sm:text-sm text-xs text-gray-400"
        >
          {birthday && (
            <span>
              Born: {birthday}
              {deathday && ` — Died: ${deathday}`}
            </span>
          )}
          {placeOfBirth && <span>{placeOfBirth}</span>}
        </m.div>

        {/* Biography */}
        <m.p
          variants={fadeDown}
          className={`${paragraph} will-change-transform motion-reduce:transform-none`}
        >
          <span>
            {truncated && !showFullBio ? `${bio.slice(0, 400)}...` : bio}
          </span>
          {truncated && (
            <button
              type="button"
              className="font-bold ml-1 hover:underline transition-all duration-300"
              onClick={() => setShowFullBio((prev) => !prev)}
            >
              {showFullBio ? "show less" : "show more"}
            </button>
          )}
        </m.p>
      </m.div>
    </div>
  );
};

export default DirectorHeader;
