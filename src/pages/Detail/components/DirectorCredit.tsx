import { memo, FC } from "react";
import { m } from "framer-motion";
import { Link } from "react-router-dom";

import { useMotion } from "@/hooks/useMotion";

interface CrewMember {
  id: number;
  name: string;
  job: string;
}

interface DirectorCreditProps {
  crew: CrewMember[];
}

const DirectorCredit: FC<DirectorCreditProps> = ({ crew }) => {
  const { fadeDown } = useMotion();

  const directors = crew.filter((member) => member.job === "Director");

  if (directors.length === 0) return null;

  return (
    <m.p
      variants={fadeDown}
      className="text-gray-400 md:text-[15px] sm:text-[14px] xs:text-[13px] text-[12.5px] will-change-transform motion-reduce:transform-none"
    >
      <span>Directed by </span>
      {directors.map((director, index) => (
        <span key={director.id}>
          <Link
            to={`/director/${director.id}`}
            className="text-secColor font-semibold hover:underline transition-all duration-300"
          >
            {director.name}
          </Link>
          {index < directors.length - 1 && ", "}
        </span>
      ))}
    </m.p>
  );
};

export default memo(DirectorCredit, (prevProps, newProps) => {
  return prevProps.crew[0]?.id === newProps.crew[0]?.id;
});
