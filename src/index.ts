import { WebSocketServer, WebSocket } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

interface User {
    socket: WebSocket,
    room: string
}

let userCount = 0;

let allSockets: User[] = []

wss.on("connection", (socket) => {

    userCount = userCount + 1;
    console.log("user conected #" + userCount );

    socket.on("message", (message) => {
        const parsedMessage = JSON.parse(message.toString());

        // type === join
         if(parsedMessage.type === "join") {
            console.log("user joined room: " + parsedMessage.payload.roomId);
             const user: User = { socket, room: parsedMessage.payload.roomId };
             allSockets.push(user);
         }

        // type === chat
        if(parsedMessage.type === "chat") {
            console.log("user wants to chat");
            let currentUserRoom = null;
            for(let i = 0; i < allSockets.length; i++) {
                if(allSockets[i]?.socket === socket) {
                    currentUserRoom = allSockets[i]?.room;
                }
            }

            for (let i = 0; i < allSockets.length; i++) {
                if(allSockets[i]?.room === currentUserRoom) {
                    const messageToSend = {
                        type: "chat",
                        payload: {
                            room: currentUserRoom,
                            message: parsedMessage.payload.message
                        }
                    };
                    allSockets[i]?.socket.send(JSON.stringify(messageToSend));
                }
            }
        }

    })

    // socket.on("disconnect", () => {
    //     allSockets = allSockets.filter(x => x !== socket);
    //     userCount = userCount - 1;
    //     console.log("user disconnected #" + userCount );
    // })

})