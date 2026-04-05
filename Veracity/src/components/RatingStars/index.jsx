import { Star } from "lucide-react";

export default function RatingStars({ rating }) {

  return (
    <div className="flex items-center gap-1">

      {[1,2,3,4,5].map((i)=>(
        <Star
          key={i}
          size={16}
          className={i <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
        />
      ))}

      <span className="text-sm text-gray-600 ml-1">
        {rating}
      </span>

    </div>
  );
}