import React, { useState, useEffect }  from 'react';
import './Sidebar.css';
import SidebarChat from './SidebarChat'
import db from "./firebase"; 
import { useStateValue } from './StateProvider';
import { Avatar, IconButton } from '@mui/material';
import DonutLarge from '@mui/icons-material/DonutLarge';
import Chat from '@mui/icons-material/Chat';
import MoreVert from '@mui/icons-material/MoreVert';
import { SearchOutlined } from '@mui/icons-material';
import { collection, onSnapshot } from 'firebase/firestore';

function Sidebar() {
    const [rooms, setRooms] = useState([]);
    const [ {user}, dispatch] = useStateValue();

    useEffect(() => {
      const roomsRef = collection(db, "rooms");
      const unsubscribe = onSnapshot(roomsRef, (snapshot) =>
       setRooms(
         snapshot.docs.map((doc) => ({
           id: doc.id,
           data: doc.data(),
         }))
       ));
     
     return () => {
       unsubscribe();
     }
    }, []);

  return (
    <div className='sidebar'>
        <div className='sidebar__header'>
          <Avatar src={user?.photoURL} />
           <div className='sidebar__headerRight'>
                <IconButton>
                     < DonutLarge/>
                </IconButton>

                <IconButton>
                     < Chat />
                </IconButton>
                
                <IconButton>
                     < MoreVert />
                </IconButton>

           </div>
        </div>

        <div className='sidebar__search'>
            <div className='sidebar__searchContainer'>
            < SearchOutlined />
             <input placeholder='Search or start new chat' type='text' />
            </div>
            
        </div>

        <div className='sidebar__chats'>
            < SidebarChat addNewChat />
            {rooms.map( room => (
              <SidebarChat key={room.id} id={room.id} name={room.data.name} />
            ))}
             
        </div>
      
    </div>
  );
}

export default Sidebar;