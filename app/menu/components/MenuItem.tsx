"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Star, UtensilsCrossed, Leaf, Fish, Flame, Milk, Beef, Heart } from "lucide-react";
import { MenuItem as MenuItemType, MenuTag } from "@/lib/menu-types";

// Tiny neutral (deep-olive) blurred placeholder so cards show an instant preview
// and fade in, instead of a grey box that pops when the image arrives.
const BLUR_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAGCAIAAABxZ0isAAAAEUlEQVR42mPQ0lPBihgGUgIA0dAXQUipIOkAAAAASUVORK5CYII=";

// Elegant tag icons
const TAG_ICONS: Record<MenuTag, React.ReactNode> = {
  vegetarian: <Leaf className="w-3 h-3" />,
  seafood: <Fish className="w-3 h-3" />,
  truffle: <Star className="w-3 h-3" />,
  spicy: <Flame className="w-3 h-3" />,
  cheese: <Milk className="w-3 h-3" />,
  meat: <Beef className="w-3 h-3" />,
  healthy: <Heart className="w-3 h-3" />,
  signature: <Star className="w-3 h-3" />,
};

interface MenuItemProps {
  item: MenuItemType;
  index: number;
  onClick: () => void;
  // Above-the-fold cards load eagerly with high priority; the rest stay lazy.
  priority?: boolean;
}

export function MenuItem({ item, index, onClick, priority = false }: MenuItemProps) {
  const hasImage = item.image && item.image !== "";

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.2) }}
      onClick={onClick}
      className={`
        group relative bg-card rounded-xl border cursor-pointer
        transition-all duration-200 overflow-hidden
        ${item.isSignature 
          ? "border-accent/40 ring-1 ring-accent/20" 
          : "border-border hover:border-accent/30"
        }
        hover:shadow-lg hover:shadow-accent/5 hover:-translate-y-0.5
      `}
    >
      {/* Image Section */}
      {hasImage ? (
        <div className="relative aspect-4/3 bg-secondary overflow-hidden">
          <Image
            src={item.image!}
            alt={item.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            priority={priority}
            loading={priority ? undefined : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
          />

          {/* Signature Badge */}
          {item.isSignature && (
            <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 bg-accent text-accent-foreground text-[10px] font-bold uppercase tracking-wide rounded-md shadow-lg">
              <Star size={10} className="fill-current" />
              <span>Signature</span>
            </div>
          )}

          {/* Price Badge */}
          <div className="absolute bottom-2 right-2 px-2.5 py-1 bg-primary/90 backdrop-blur-sm rounded-lg shadow-lg">
            <span className="text-lg font-bold text-accent">{item.price}</span>
            <span className="text-[10px] text-muted-foreground ml-0.5">DH</span>
          </div>

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      ) : (
        <div className="relative aspect-4/3 bg-secondary/40 overflow-hidden flex items-center justify-center">
          <UtensilsCrossed className="w-10 h-10 text-accent/20" />

          {/* Signature Badge */}
          {item.isSignature && (
            <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 bg-accent text-accent-foreground text-[10px] font-bold uppercase tracking-wide rounded-md shadow-lg">
              <Star size={10} className="fill-current" />
              <span>Signature</span>
            </div>
          )}

          {/* Price Badge */}
          <div className="absolute bottom-2 right-2 px-2.5 py-1 bg-primary/90 backdrop-blur-sm rounded-lg shadow-lg">
            <span className="text-lg font-bold text-accent">{item.price}</span>
            <span className="text-[10px] text-muted-foreground ml-0.5">DH</span>
          </div>
        </div>
      )}

      {/* Content Section */}
      <div className="p-3">
        {/* Title */}
        <h3 className="font-heading text-sm font-semibold text-foreground group-hover:text-accent transition-colors line-clamp-1">
          {item.name}
        </h3>
        
        {/* Description */}
        <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed min-h-10">
          {item.description}
        </p>

        {/* Tags */}
        {item.tags.length > 0 && (
          <div className="mt-2 flex items-center gap-1">
            {item.tags.slice(0, 4).map((tag) => {
              const icon = TAG_ICONS[tag as MenuTag];
              if (!icon) return null;
              return (
                <span
                  key={tag}
                  className="inline-flex items-center justify-center w-5 h-5 rounded bg-secondary/80 text-muted-foreground"
                >
                  {icon}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </motion.article>
  );
}
