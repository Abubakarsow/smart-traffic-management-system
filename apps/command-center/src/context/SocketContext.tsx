"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  lastEvent: any;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  lastEvent: null,
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<any>(null);

  useEffect(() => {
    const socketInstance = io(process.env.NEXT_PUBLIC_REALTIME_URL || "http://localhost:3005");

    socketInstance.on("connect", () => {
      console.log("Connected to STMS Real-time Service");
      setIsConnected(true);
    });

    socketInstance.on("disconnect", () => {
      console.log("Disconnected from STMS Real-time Service");
      setIsConnected(false);
    });

    // Universal listener for debugging
    socketInstance.onAny((eventName, ...args) => {
      console.log(`Socket Event [${eventName}]:`, args);
      setLastEvent({ type: eventName, data: args[0] });
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected, lastEvent }}>
      {children}
    </SocketContext.Provider>
  );
};
