import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  // Game save/load endpoints
  app.post("/api/save-game", async (req, res) => {
    try {
      const gameData = req.body;
      
      // Basic validation
      if (!gameData.characterName || !gameData.characterTrope || !gameData.currentChapter) {
        return res.status(400).json({ success: false, error: "Missing required game data" });
      }
      
      if (!gameData.saveSlot || gameData.saveSlot < 1 || gameData.saveSlot > 5) {
        return res.status(400).json({ success: false, error: "Invalid save slot (must be 1-5)" });
      }
      
      // For demo purposes, lock to userId 1 (remove user control)
      const secureGameData = {
        ...gameData,
        userId: 1
      };
      
      const savedGame = await storage.saveGame(secureGameData);
      res.json({ success: true, data: savedGame });
    } catch (error) {
      console.error("Error saving game:", error);
      res.status(500).json({ success: false, error: "Failed to save game" });
    }
  });

  app.get("/api/load-game/:saveSlot", async (req, res) => {
    try {
      const saveSlot = parseInt(req.params.saveSlot);
      
      if (isNaN(saveSlot) || saveSlot < 1 || saveSlot > 5) {
        return res.status(400).json({ success: false, error: "Invalid save slot" });
      }
      
      // For demo purposes, lock to userId 1
      const gameData = await storage.loadGame(1, saveSlot);
      
      if (gameData) {
        res.json({ success: true, data: gameData });
      } else {
        res.status(404).json({ success: false, error: "Save game not found" });
      }
    } catch (error) {
      console.error("Error loading game:", error);
      res.status(500).json({ success: false, error: "Failed to load game" });
    }
  });

  app.get("/api/saves", async (req, res) => {
    try {
      // For demo purposes, lock to userId 1
      const saves = await storage.getAllSaves(1);
      res.json({ success: true, data: saves });
    } catch (error) {
      console.error("Error fetching saves:", error);
      res.status(500).json({ success: false, error: "Failed to fetch saves" });
    }
  });

  app.delete("/api/delete-game/:saveSlot", async (req, res) => {
    try {
      const saveSlot = parseInt(req.params.saveSlot);
      
      if (isNaN(saveSlot) || saveSlot < 1 || saveSlot > 5) {
        return res.status(400).json({ success: false, error: "Invalid save slot" });
      }
      
      // For demo purposes, lock to userId 1
      await storage.deleteGame(1, saveSlot);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting save:", error);
      res.status(500).json({ success: false, error: "Failed to delete save" });
    }
  });

  app.post("/api/complete-chapter", async (req, res) => {
    try {
      const chapterData = req.body;
      const completion = await storage.completeChapter(chapterData);
      res.json({ success: true, data: completion });
    } catch (error) {
      console.error("Error recording chapter completion:", error);
      res.status(500).json({ success: false, error: "Failed to record chapter completion" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
