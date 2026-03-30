import { useState, useEffect, useRef } from 'react';
import { Galleria } from 'primereact/galleria';
import { Button } from 'primereact/button';
import axios from 'axios';
import moment from 'moment';
import { useParams } from 'react-router-dom';
import Datepicker from '../../../components/common/date-picker';
import { BlockUI } from 'primereact/blockui';
import { ProgressSpinner } from 'primereact/progressspinner';

interface Image {
  id: number;
  imagePath: string;
  username: string;
  ipAddress: string;
  createdAt: string;
}

export default function AdminGalleryPage() {
  const { userId } = useParams();
  const [images, setImages] = useState<Image[]>([]);
  const [work_count, setWork_count] = useState<number>(0);
  const [idle_count, setIdle_count] = useState<number>(0);
  const [sleep_count, setSleep_count] = useState<number>(0);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const galleria = useRef<Galleria>(null);
  const [loading, setLoading] = useState<boolean>(true);
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!galleria.current) return;

      switch (event.key) {
        case 'Escape':
          galleria.current.hide();
          break;

        case 'ArrowRight':
          setActiveIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
          break;

        case 'ArrowLeft':
          setActiveIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [images.length]);
  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getImages = async (date: unknown) => {
    const params = {
      userId,
      startedAt: date,
    };
    try {
      const res = await axios.get(
        process.env.REACT_APP_BACKEND_API + '/images/user',
        { params },
      );
      if (res.status === 200) {
        setImages(res.data.imageFiles);
        setWork_count(res.data.work_count);
        setIdle_count(res.data.idle_count);
        setSleep_count(res.data.sleep_count);
        setLoading(true);
      }
    } catch (error) {
      console.error('Error fetching images:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const today = getToday();
    void getImages(today);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleClick = (date: unknown) => {
    setLoading(false);
    if (date) {
      const formattedDate = moment.isMoment(date) ? date : moment(date as Date);
      const sendDate = formattedDate.format('YYYY-MM-DD');
      getImages(sendDate);
    } else {
      console.log('No date selected');
    }
  };

  const itemTemplate = (item: { imagePath: string; alt?: string }) => {
    return (
      <img
        src={item.imagePath}
        alt={item.alt}
        style={{ width: '100%', display: 'block' }}
      />
    );
  };

  const thumbnailTemplate = (item: { imagePath: string; alt?: string }) => {
    return (
      <img src={item.imagePath} alt={item.alt} style={{ display: 'block' }} />
    );
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);

    const jst = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Tokyo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(date);

    return jst;
  };

  return (
    <div>
      <Datepicker
        work_count={work_count}
        idle_count={idle_count}
        sleep_count={sleep_count}
        onDateClick={handleClick}
      />
      <label htmlFor="buttondisplay" className="font-bold block pl-8 pt-6">
        Images
      </label>
      {loading ? (
        <BlockUI blocked={!loading}>
          <div className="card flex justify-content-center mt-8">
            <ProgressSpinner />
          </div>
        </BlockUI>
      ) : (
        <div className="card flex justify-content-center">
          <Galleria
            ref={galleria}
            value={images}
            numVisible={7}
            style={{ width: '1048px' }}
            activeIndex={activeIndex}
            onItemChange={(e) => setActiveIndex(e.index)}
            circular
            fullScreen
            showItemNavigators
            showThumbnails={false}
            item={itemTemplate}
            thumbnail={thumbnailTemplate}
            header={
              <div style={{ textAlign: 'right', padding: '0.5rem' }}>
                <Button
                  icon="pi pi-times"
                  className="p-button-rounded p-button-danger p-button-text"
                  style={{ fontSize: '2rem', color: 'white' }}
                  onClick={() => galleria.current?.hide()}
                />
              </div>
            }
          />
          <div className="grid mt-2 pl-8 pr-8">
            {images &&
              images.map((image, index) => {
                const imgEl = (
                  <img
                    src={image.imagePath}
                    alt={'pic'}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setActiveIndex(index);
                      galleria.current && galleria.current.show();
                    }}
                  />
                );
                return (
                  <div className="col-2" key={index}>
                    {imgEl}
                    <span>{formatDate(image.createdAt)}</span>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
