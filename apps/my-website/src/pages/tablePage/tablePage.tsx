import { Table } from '@mono/ui/components';

import styles from './styles.module.css';

interface Person {
  id: string;
  name: string;
  age: number;
  dateOfBirth: string;
}

const people: Person[] = [
  {
    id: '1',
    name: 'Jimmy',
    age: 25,
    dateOfBirth: '20.01.1956',
  },
  {
    id: '2',
    name: 'Tommy',
    age: 74,
    dateOfBirth: '10.09.1954',
  },
  {
    id: '3',
    name: 'Anthony',
    age: 16,
    dateOfBirth: '18.05.1990',
  },
];

export const TablePage = () => {
  return (
    <div className={styles.container}>
      <Table
        data={people}
        columns={[
          {
            key: 'name',
            type: 'text',
            icon: 'UserIcon',
            heading: 'Name',
            data: (person) => ({
              value: person.name,
            }),
          },
          {
            key: 'age',
            type: 'number',
            icon: 'HashIcon',
            heading: 'Age',
            data: (person) => ({
              value: person.age,
            }),
          },
          {
            key: 'dateOfBirth',
            type: 'text',
            icon: 'CalendarIcon',
            heading: 'DOB',
            data: (person) => ({
              value: person.dateOfBirth,
            }),
          },
        ]}
      />
    </div>
  );
};
