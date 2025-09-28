import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Zap, Heart, Brain, Gauge, Shield } from "lucide-react";

interface LevelUpNotificationProps {
  isOpen: boolean;
  onClose: () => void;
  newLevel: number;
  trope: string;
  statBonuses: Record<string, number>;
}

export default function LevelUpNotification({ 
  isOpen, 
  onClose, 
  newLevel, 
  trope, 
  statBonuses 
}: LevelUpNotificationProps) {
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldShow(true);
      // Auto close after 5 seconds
      const timer = setTimeout(() => {
        setShouldShow(false);
        setTimeout(onClose, 300); // Wait for animation
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getStatIcon = (stat: string) => {
    switch (stat) {
      case 'strength': return <Zap className="w-4 h-4 text-orange-400" />;
      case 'maxHealth': return <Heart className="w-4 h-4 text-red-400" />;
      case 'intelligence': return <Brain className="w-4 h-4 text-blue-400" />;
      case 'agility': return <Gauge className="w-4 h-4 text-green-400" />;
      case 'sanityResistance': return <Shield className="w-4 h-4 text-purple-400" />;
      default: return <TrendingUp className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getStatName = (stat: string) => {
    switch (stat) {
      case 'maxHealth': return 'Health';
      case 'sanityResistance': return 'Sanity Resistance';
      default: return stat.charAt(0).toUpperCase() + stat.slice(1);
    }
  };

  return (
    <div className={`fixed inset-0 flex items-center justify-center z-50 pointer-events-none transition-opacity duration-300 ${
      shouldShow ? 'opacity-100' : 'opacity-0'
    }`}>
      <Card className={`bg-gradient-to-br from-yellow-900 to-orange-900 border-2 border-yellow-400 shadow-2xl max-w-md mx-4 pointer-events-auto transition-transform duration-300 ${
        shouldShow ? 'scale-100' : 'scale-90'
      }`}>
        <CardContent className="p-6 text-center">
          {/* Level Up Header */}
          <div className="mb-4">
            <div className="text-4xl font-bold text-yellow-400 mb-2 animate-pulse">
              LEVEL UP!
            </div>
            <div className="text-xl text-white">
              Level {newLevel}
            </div>
            <Badge 
              variant="outline" 
              className="mt-2 border-yellow-400 text-yellow-400 bg-yellow-900/30"
            >
              {trope.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>

          {/* Stat Bonuses */}
          <div className="space-y-3">
            <div className="text-lg font-semibold text-yellow-300 mb-3">
              Stat Improvements
            </div>
            
            {Object.entries(statBonuses).map(([stat, bonus]) => (
              <div 
                key={stat} 
                className="flex items-center justify-between bg-black/30 rounded-lg p-3"
              >
                <div className="flex items-center gap-2">
                  {getStatIcon(stat)}
                  <span className="text-white font-medium">
                    {getStatName(stat)}
                  </span>
                </div>
                <div className="text-green-400 font-bold">
                  +{bonus}
                </div>
              </div>
            ))}
          </div>

          {/* Health Restored Message */}
          <div className="mt-4 text-sm text-green-300 bg-green-900/30 rounded-lg p-2">
            ✨ Health fully restored!
          </div>

          {/* Close Button */}
          <button
            onClick={() => {
              setShouldShow(false);
              setTimeout(onClose, 300);
            }}
            className="mt-4 px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-black font-semibold rounded-lg transition-colors"
          >
            Continue
          </button>
        </CardContent>
      </Card>
    </div>
  );
}