import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Play } from "lucide-react";
import { useChapter } from "@/lib/stores/useChapter";
import { useGame } from "@/lib/stores/useGame";
import { chapterPosters } from "@/lib/gameData";

export default function ChapterSelector() {
  const { chapters, selectChapter, completedChapters } = useChapter();
  const { start } = useGame();

  const handleChapterSelect = (chapterId: any) => {
    selectChapter(chapterId);
    start();
  };

  return (
    <div className="w-full h-full bg-gradient-to-b from-black via-red-900 to-black flex items-center justify-center p-4">
      <div className="max-w-7xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-6xl font-mono text-red-400 mb-4 tracking-wider">
            HORROR ANTHOLOGY
          </h1>
          <p className="text-xl text-green-400 font-mono">
            Choose your nightmare...
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {chapters.map((chapter) => {
            const poster = chapterPosters[chapter.id];
            const isCompleted = completedChapters.includes(chapter.id);
            const isLocked = !chapter.unlocked;

            return (
              <Card
                key={chapter.id}
                className={`bg-black/90 border-2 transition-all duration-300 hover:scale-105 ${
                  isLocked 
                    ? "border-gray-600 opacity-50" 
                    : `border-2 hover:border-4`
                } ${
                  chapter.id === "slasher_camp" ? "border-orange-500 hover:border-orange-400" :
                  chapter.id === "haunted_house" ? "border-purple-500 hover:border-purple-400" :
                  chapter.id === "alien_invasion" ? "border-green-500 hover:border-green-400" :
                  "border-red-500 hover:border-red-400"
                }`}
              >
                <CardHeader className="text-center pb-2">
                  <div className="relative">
                    {isLocked && (
                      <div className="absolute inset-0 flex items-center justify-center z-10">
                        <Lock className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                    
                    {/* Movie Poster Style Header */}
                    <div className={`p-4 rounded-lg mb-4 ${
                      chapter.id === "slasher_camp" ? "bg-gradient-to-b from-orange-600 to-orange-800" :
                      chapter.id === "haunted_house" ? "bg-gradient-to-b from-purple-600 to-purple-800" :
                      chapter.id === "alien_invasion" ? "bg-gradient-to-b from-green-600 to-green-800" :
                      "bg-gradient-to-b from-red-600 to-red-800"
                    }`}>
                      <CardTitle className="text-2xl font-mono text-white tracking-wider">
                        {poster.title}
                      </CardTitle>
                      <p className="text-sm italic text-gray-200 mt-1">
                        {poster.tagline}
                      </p>
                      <Badge variant="destructive" className="mt-2">
                        {poster.rating}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="text-center">
                    <h3 className="text-lg font-bold text-green-400 mb-2">
                      {chapter.title}
                    </h3>
                    <p className="text-sm text-gray-300 mb-3">
                      {chapter.description}
                    </p>
                    <p className="text-xs text-purple-300 italic mb-4">
                      Inspired by: {chapter.movieInspiration}
                    </p>
                  </div>

                  {/* Features */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-purple-400">
                      Features:
                    </h4>
                    {poster.features.map((feature, index) => (
                      <Badge key={index} variant="outline" className="text-xs mr-1 mb-1 border-green-400 text-green-400">
                        {feature}
                      </Badge>
                    ))}
                  </div>

                  {/* Objectives */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-purple-400">
                      Objectives:
                    </h4>
                    <ul className="text-xs text-gray-300 space-y-1">
                      {chapter.objectives.map((objective, index) => (
                        <li key={index} className="flex items-center">
                          <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                          {objective}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Status and Action */}
                  <div className="pt-4 border-t border-gray-700">
                    {isCompleted && (
                      <Badge className="mb-2 bg-green-600 text-white">
                        Completed
                      </Badge>
                    )}
                    
                    <Button
                      onClick={() => handleChapterSelect(chapter.id)}
                      disabled={isLocked}
                      className={`w-full font-mono ${
                        isLocked 
                          ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                          : chapter.id === "slasher_camp" ? "bg-orange-600 hover:bg-orange-700" :
                            chapter.id === "haunted_house" ? "bg-purple-600 hover:bg-purple-700" :
                            chapter.id === "alien_invasion" ? "bg-green-600 hover:bg-green-700" :
                            "bg-red-600 hover:bg-red-700"
                      }`}
                    >
                      {isLocked ? (
                        <Lock className="w-4 h-4 mr-2" />
                      ) : (
                        <Play className="w-4 h-4 mr-2" />
                      )}
                      {isLocked ? "Locked" : "Enter"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
