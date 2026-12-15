import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Story } from "../types";
import { useHeritage } from "../contexts/HeritageContext";
import BookCover from "./BookCover";

interface StoryCardProps {
  story: Story;
}

const categoryLabels: Record<Story["category"], string> = {
  antipoesia: "Antipoesía y Poesía",
  cronica: "Crónica y Memoria",
  relato: "Relato Territorial",
};

export default function StoryCard({ story }: StoryCardProps) {
  const { isVisited, isCompleted } = useHeritage();
  const visited = isVisited(story.id);
  const completed = isCompleted(story.id);

  return (
    <Link
      to={`/story/${story.id}`}
      className="group flex flex-col border border-[#D8E2EB] bg-white rounded-lg overflow-hidden transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#0050EE]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0050EE]"
    >
      <BookCover story={story} className="aspect-[3/4] w-full" />

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#4A5872]">
            <span>{categoryLabels[story.category]}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{story.sector}</span>
          </div>

          <h3 className="mt-1.5 font-display text-base font-semibold leading-snug text-[#101D35] group-hover:text-[#0050EE] transition-colors">
            {story.title}
          </h3>
          <p className="mt-1 text-xs text-[#4A5872] truncate">{story.author}</p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#D8E2EB]/70 pt-3 text-xs">
          <span className="font-medium text-[#0050EE]">
            {completed ? "Completada" : visited ? "Explorada" : "Leer archivo"}
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#4A5872] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0050EE]" />
        </div>
      </div>
    </Link>
  );
}
