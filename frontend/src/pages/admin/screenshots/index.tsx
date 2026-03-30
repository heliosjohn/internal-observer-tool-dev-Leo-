import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';

interface User {
  id: string;
  username: string;
  ipAddress: string;
  image: string;
  count: string;
}

export default function AdminScreenshotsPage() {
  const navigate = useNavigate();

  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [ui, setUi] = useState<boolean | null>(false);

  useEffect(() => {
    const getUsers = async () => {
      try {
        const res = await axios.get(
          process.env.REACT_APP_BACKEND_API + '/users',
        );
        if (res.statusText === 'OK') {
          setUsers(res.data);
        } else {
          alert(res.data.Msg);
        }
      } catch (error) {
        console.log(error);
      }
    };
    getUsers();
  }, []);

  useEffect(() => {
    if (selectedUser) {
      navigate(`/admin/gallery/${selectedUser.id}`);
    }
  }, [selectedUser, navigate]);

  const handleListClick = () => {
    setUi(false);
  };

  const handleGalleryClick = () => {
    setUi(true);
  };

  const connectDetailPage = (user: User) => {
    setSelectedUser(user);
  };

  return (
    <>
      <div className="card">
        <div className="flex align-items-center justify-content-between">
          <div></div>
          <div className="flex pt-2 pb-2 align-right pr-8">
            <Button
              icon="pi pi-list"
              className="p-button-rounded"
              onClick={handleListClick}
            />
            <Button
              icon="pi pi-microsoft"
              className="p-button-rounded"
              onClick={handleGalleryClick}
            />
          </div>
        </div>
        {!ui ? (
          <DataTable
            className="table"
            dataKey="id"
            tableStyle={{ minWidth: '50rem' }}
            value={users}
            selectionMode="single"
            selection={selectedUser!}
            onSelectionChange={(e) => setSelectedUser(e.value as User)}
          >
            <Column field="id" header="Id" />
            <Column
              field="username"
              header="Username"
              body={(row: User) => (
                <Link className="w-full" to={`/admin/gallery/${row.id}`}>
                  {row.username}
                </Link>
              )}
            />
            <Column
              field="ipAddress"
              header="IpAddress"
              body={(row: User) => (
                <Link to={`/admin/gallery/${row.id}`}>{row.ipAddress}</Link>
              )}
            />
            <Column field="count" header="Count" />
          </DataTable>
        ) : (
          <div className="card-mode">
            {users.map((user, index) => {
              return (
                <Card
                  title={user.username}
                  className="user-card"
                  key={index}
                  onClick={() => connectDetailPage(user)}
                >
                  <div className="flex align-items-center justify-content-between">
                    <span className="m-0">{user.ipAddress}</span>
                    <span className="m-0">{'images: ' + user.count}</span>
                    <span className="pi pi-chevron-right"></span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
