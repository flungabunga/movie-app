import { FC } from "react";
import { Link } from "react-router-dom";

import Image from "@/common/Image";
import { useMediaQuery } from "usehooks-ts";

interface DirectorCardProps {
  id: number;
  name: string;
  profilePath: string | null;
  knownFor: Array<{ title?: string; name?: string }>;
}

const DirectorCard: FC<DirectorCardProps> = ({
  id,
  name,
  profilePath,
  knownFor,
}) => {
  const isMobile = useMediaQuery("(max-width: 380px)");

  const knownForText = knownFor
    .map((item) => item.title || item.name)
    .filter(Boolean)
    .slice(0, 3)
    .join(", ");

  return (
    <Link
      to={`/director/${id}`}
      className="dark:bg-[#1f1f1f] bg-[#f5f5f5] rounded-lg overflow-hidden group hover:shadow-lg transition-all duration-300 flex flex-col"
    >
      <div className="w-full xs:h-[200px] h-[170px] overflow-hidden">
        {profilePath ? (
          <Image
            width={170}
            height={isMobile ? 170 : 200}
            src={`https://image.tmdb.org/t/p/w342/${profilePath}`}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-[#2a2a2a] flex items-center justify-center">
            <span className="text-gray-500 text-4xl font-bold">
              {name.charAt(0)}
            </span>
          </div>
        )}
      </div>

      <div className="p-3 flex flex-col gap-1">
        <h4 className="dark:text-gray-200 text-gray-800 sm:text-[14.75px] text-[13.5px] font-semibold leading-snug truncate">
          {name}
        </h4>
        {knownForText && (
          <p className="dark:text-gray-400 text-gray-500 text-[11.5px] leading-snug line-clamp-2">
            {knownForText}
          </p>
        )}
      </div>
    </Link>
  );
};

export default DirectorCard;
