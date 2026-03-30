import { useEffect, useState } from 'react';
import { Calendar } from 'primereact/calendar';
import { Nullable } from 'primereact/ts-helpers';
import { Button } from 'primereact/button';

interface DatePickerProps {
  work_count: number;
  idle_count: number;
  sleep_count: number;
  onDateClick?: (date: any) => void; // Optional callback function
}

const Datepicker: React.FC<DatePickerProps> = ({
  work_count,
  idle_count,
  sleep_count,
  onDateClick
}) => {
  const [date, setDate] = useState<Nullable<Date>>(null);

  useEffect(() => {
    if (date) {
      if (onDateClick) {
        onDateClick(date);
      }
    } else {
      const newDate = new Date();
      setDate(newDate);
      if (onDateClick) {
        onDateClick(date);
      }
    }
  }, [date, onDateClick]);

  const increaseDate = () => {
    if (date) {
      const newDate = new Date(date);
      newDate.setDate(newDate.getDate() + 1); // Increase date by 1 day
      setDate(newDate);
    }
  };

  const decreaseDate = () => {
    if (date) {
      const newDate = new Date(date);
      newDate.setDate(newDate.getDate() - 1); // Decrease date by 1 day
      setDate(newDate);
    }
  };

  const formatCount = (count: number) => {
    const totalSeconds = count * 5;

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return (
      `${hours.toString().padStart(2, '0')}:` +
      `${minutes.toString().padStart(2, '0')}:` +
      `${seconds.toString().padStart(2, '0')}`
    );
  };

  return (
    <div className="card pl-8 pt-6">
      <div className="flex-auto">
        <label htmlFor="buttondisplay" className="font-bold block mb-2">
          Pick Date
        </label>
        <div className="flex items-center space-x-2">
          {' '}
          {/* Adjusted for spacing */}
          <Button
            icon="pi pi-arrow-left"
            className="p-button-rounded"
            onClick={decreaseDate}
          />
          <Calendar value={date} onChange={(e) => setDate(e.value)} showIcon />
          <Button
            icon="pi pi-arrow-right"
            className="p-button-rounded"
            onClick={increaseDate}
          />
          <div style={{ width: '5%' }}></div>
          <div
            className="flex items-center"
            style={{ fontSize: '24px', color: 'grey', paddingLeft: '2%' }}
          >
            Total:{formatCount(work_count + idle_count + sleep_count)}
          </div>
          <div
            className="flex items-center"
            style={{ fontSize: '24px', color: 'green', paddingLeft: '2%' }}
          >
            Work: {formatCount(work_count)}
          </div>
          <div
            className="flex items-center"
            style={{ fontSize: '24px', color: 'red', paddingLeft: '2%' }}
          >
            Idle: {formatCount(idle_count)}
          </div>
          <div
            className="flex items-center"
            style={{ fontSize: '24px', color: '', paddingLeft: '2%' }}
          >
            Sleep: {formatCount(sleep_count)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Datepicker;
