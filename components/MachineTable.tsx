import { useState } from 'react';
import { Machine } from '../types/green-room';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { ArrowUpDown, Search } from 'lucide-react';

interface MachineTableProps {
  machines: Machine[];
  onMachineClick?: (machine: Machine) => void;
}

export function MachineTable({ machines, onMachineClick }: MachineTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<keyof Machine>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: keyof Machine) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredMachines = machines.filter(machine => 
    machine.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    machine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    machine.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    machine.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedMachines = [...filteredMachines].sort((a, b) => {
    const aValue = a[sortField] || '';
    const bValue = b[sortField] || '';
    
    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const getStatusVariant = (status: Machine['status']) => {
    switch (status) {
      case 'active':
        return 'default';
      case 'down':
        return 'destructive';
      case 'maintenance':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search machines..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('id')}
                  className="h-8 px-2"
                >
                  Machine ID
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('type')}
                  className="h-8 px-2"
                >
                  Type
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('category')}
                  className="h-8 px-2"
                >
                  Category
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('status')}
                  className="h-8 px-2"
                >
                  Status
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Last Backup</TableHead>
              <TableHead>Last Downtime</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedMachines.map((machine) => (
              <TableRow
                key={machine.id}
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => onMachineClick?.(machine)}
              >
                <TableCell>{machine.id}</TableCell>
                <TableCell>{machine.type}</TableCell>
                <TableCell>{machine.category}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(machine.status)}>
                    {machine.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className={
                    machine.lastBackup && machine.lastBackup !== 'N/A' && 
                    new Date(machine.lastBackup) < new Date(Date.now() - 180 * 24 * 60 * 60 * 1000)
                      ? 'text-red-600'
                      : ''
                  }>
                    {machine.lastBackup || 'N/A'}
                  </span>
                </TableCell>
                <TableCell>{machine.lastDowntime || '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <p className="text-sm text-muted-foreground">
        Showing {sortedMachines.length} of {machines.length} machines
      </p>
    </div>
  );
}
