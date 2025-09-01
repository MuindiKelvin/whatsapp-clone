import { useEffect, useState } from "react";
import { Avatar } from '@mui/material';
import React from 'react';
import './SidebarChat.css';
import db from "./firebase";
import { Link } from "react-router-dom";
import { collection, onSnapshot, addDoc, orderBy, query } from 'firebase/firestore';

function SidebarChat({ id, name, addNewChat }) {
     const [seed, setSeed] = useState("");
     const [messages, setMessages] = useState([]);
     
    useEffect(() => {
        if (id) {
            const messagesRef = collection(db, "rooms", id, "messages");
            const q = query(messagesRef, orderBy("timestamp", "desc"));
            const unsubscribe = onSnapshot(q, (snapshot) => {
                setMessages(snapshot.docs.map((doc) => doc.data()));
            });

            return () => unsubscribe();
        }
    }, [id]);

     useEffect(() => {
         setSeed(Math.floor(Math.random() * 5000));
     }, []);

     const createChat = async () => {
         const roomName = prompt("Please enter name for chat room");

         if (roomName) {
             try {
                 const roomsRef = collection(db, "rooms");
                 await addDoc(roomsRef, {
                     name: roomName,
                 });
             } catch (error) {
                 console.error("Error creating chat:", error);
             }
         }
     };

  return !addNewChat ? (
  <Link to={`/rooms/${id}`}>
        <div className='sidebarChat'>
            <Avatar src={`https://avatars.dicebear.com/api/human/${seed}.svg`} />
            <div className='sidebarChat__info'>
            <h2>{name}</h2>
            <p>{messages[0]?.message}</p>
            </div>
        
        </div>
    </Link>
  ):(
      <div onClick={createChat} className='sidebarChat'>
          <h2>Add new Chat</h2>
      </div>
  );
}

export default SidebarChat;