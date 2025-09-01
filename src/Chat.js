import { useState, useEffect } from "react";
import React from 'react';
import './Chat.css';
import { useParams } from "react-router-dom";
import { auth, provider } from './firebase';
import { useStateValue } from "./StateProvider";
import db from './firebase';
import { Avatar, IconButton } from '@mui/material';
import { MoreVert, SearchOutlined, AttachFile, InsertEmoticon, Mic } from '@mui/icons-material';
import { collection, doc, onSnapshot, addDoc, serverTimestamp, orderBy, query } from 'firebase/firestore';

function Chat() {
    const [input, setInput] = useState("");
    const [seed, setSeed] = useState("");
    const { roomId } = useParams();
    const [roomName, setRoomName] = useState("");
    const [messages, setMessages] = useState([]);
    const [{ user }, dispatch] = useStateValue();

    useEffect(() => {
        if (roomId) {
            // Get room name
            const roomRef = doc(db, "rooms", roomId);
            const unsubscribeRoom = onSnapshot(roomRef, (snapshot) => {
                if (snapshot.exists()) {
                    setRoomName(snapshot.data().name);
                }
            });

            // Get messages
            const messagesRef = collection(db, "rooms", roomId, "messages");
            const q = query(messagesRef, orderBy("timestamp", "asc"));
            const unsubscribeMessages = onSnapshot(q, (snapshot) => {
                setMessages(snapshot.docs.map((doc) => doc.data()));
            });

            // Cleanup function
            return () => {
                unsubscribeRoom();
                unsubscribeMessages();
            };
        }
    }, [roomId]);

    useEffect(() => {
        setSeed(Math.floor(Math.random() * 5000));
    }, [roomId]);

    const sendMessage = async (e) => {
        e.preventDefault();
        console.log('You typed >>> ', input);

        if (input.trim() && roomId) {
            try {
                const messagesRef = collection(db, "rooms", roomId, "messages");
                await addDoc(messagesRef, {
                    message: input,
                    name: user.displayName,
                    timestamp: serverTimestamp(),
                });
                setInput("");
            } catch (error) {
                console.error("Error sending message:", error);
            }
        }
    };

    return (
        <div className='chat'>
            <div className='chat__header'>
                <Avatar src={`https://avatars.dicebear.com/api/human/${seed}.svg`} />
                
                <div className="chat__headerInfo">
                    <h3>{roomName}</h3>
                    <p>Last seen {" "}
                        {messages.length > 0 && messages[messages.length - 1]?.timestamp
                            ? new Date(messages[messages.length - 1].timestamp.toDate()).toUTCString()
                            : "Loading..."
                        }
                    </p>
                </div>
                
                <div className='chat__headerRight'>
                    <IconButton>
                        <SearchOutlined />
                    </IconButton>

                    <IconButton>
                        <AttachFile />
                    </IconButton>
                    
                    <IconButton>
                        <MoreVert />
                    </IconButton>
                </div> 
            </div>

            <div className="chat__body">
                {messages.map((message, index) => (
                    <p key={index} className={`chat__message ${message.name === user.displayName && "chat__receiver"}`}>
                        <span className="chat__name">{message.name} </span>
                        {message.message}
                        <span className="chat__timestamp">
                            {message.timestamp ? new Date(message.timestamp.toDate()).toUTCString() : ""}
                        </span>
                    </p>
                ))}
            </div>

            <div className='chat__footer'>
                <InsertEmoticon /> 
                
                <form>
                    <input 
                        value={input} 
                        onChange={(e) => setInput(e.target.value)} 
                        placeholder="Type a message" 
                        type='text' 
                    />
                    <button onClick={sendMessage} type='submit'>Send a message</button>
                </form>
                
                <Mic />
            </div>
        </div>
    );
}

export default Chat;