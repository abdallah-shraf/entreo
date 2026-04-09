import React, { useState } from 'react';
import { Truck, Search, MapPin, User as UserIcon, CheckCircle, Clock, FileText, X, Eye } from 'lucide-react';
import { useInvoices } from '../context/InvoicesContext';
import { useDelivery } from '../context/DeliveryContext';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Delivery() {
  const { invoices } = useInvoices();
  const { drivers, deliveries, assignDriver, completeDelivery, updateDriverStatus } = useDelivery();
  const { addLog } = useAudit();
  const { user } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDriverLog, setSelectedDriverLog] = useState(null);
  const [selectedDeliveryDetails, setSelectedDeliveryDetails] = useState(null);

  const filteredDeliveries = deliveries.filter(d => 
    d.orderId.toLowerCase().includes(searchTerm.toLowerCase()) || 
    d.customer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pending = filteredDeliveries.filter(d => d.status === 'Pending');
  const outForDelivery = filteredDeliveries.filter(d => d.status === 'Out for Delivery');
  const delivered = filteredDeliveries.filter(d => d.status === 'Delivered');

  const handleAssign = (deliveryId, driverId) => {
    assignDriver(deliveryId, driverId);
    if(driverId) {
        const driverName = drivers.find(d => d.id === driverId)?.name || 'Unknown Driver';
        addLog('Assign Delivery', user?.name || 'Unknown', user?.role || 'admin', `Assigned delivery ${deliveryId} to ${driverName}`);
        toast.success(`Assigned to ${driverName}`, { style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' }});
    }
  };

  const handleComplete = (deliveryId) => {
    completeDelivery(deliveryId);
    addLog('Complete Delivery', user?.name || 'Unknown', user?.role || 'admin', `Marked delivery ${deliveryId} as completed`);
    toast.success('Delivery marked as completed', { icon: '✅', style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' }});
  };

  const renderDeliveryCard = (delivery, isOut) => {
    const assignedDriver = delivery.driverId ? drivers.find(d => d.id === delivery.driverId) : null;
    return (
      <div key={delivery.id} className="bg-card border border-border rounded-xl p-4 shadow-sm mb-3 group hover:border-primary/50 transition-colors">
        <div 
           className="cursor-pointer"
           onClick={() => setSelectedDeliveryDetails(delivery)}
        >
          <div className="flex justify-between items-start mb-2">
            <span className="flex items-center gap-1 text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-md group-hover:underline"><Eye className="w-3 h-3"/> {delivery.id}</span>
            <span className="text-xs text-muted-foreground">{new Date(delivery.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">{delivery.customer}</h4>
            <span className="text-[10px] text-muted-foreground border border-border px-1.5 py-0.5 rounded-full">{delivery.orderId}</span>
          </div>
          <div className="flex items-start gap-1.5 mt-2 text-xs text-muted-foreground">
            <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span className="line-clamp-2">{delivery.address}</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-border flex flex-col gap-2">
            {isOut && assignedDriver ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                    <Truck className="w-3 h-3" />
                  </div>
                  <span className="text-xs font-medium text-foreground">{assignedDriver.name}</span>
                </div>
                <button onClick={() => handleComplete(delivery.id)} className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white p-1.5 rounded-md transition-all shadow-md shadow-emerald-500/20" title="Mark Delivered">
                  <CheckCircle className="w-4 h-4" />
                </button>
              </div>
            ) : delivery.status === 'Delivered' ? (
                <div className="flex items-center gap-1.5 text-xs text-emerald-500 font-semibold">
                  <CheckCircle className="w-4 h-4" /> Delivered Successfully
                </div>
            ) : (
              <select 
                onChange={(e) => handleAssign(delivery.id, e.target.value)}
                className="w-full bg-background border border-border text-xs rounded-md px-2 py-1.5 focus:border-primary focus:outline-none"
                defaultValue=""
              >
                <option value="" disabled>Assign Courier...</option>
                {drivers.filter(d => d.status === 'Available').map(dr => (
                  <option key={dr.id} value={dr.id}>{dr.name} ({dr.vehicle})</option>
                ))}
              </select>
            )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-page">
      <div className="flex flex-col sm:flex-row justify-between shrink-0 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{'Delivery & Local Logistics'}</h1>
          <p className="text-sm text-muted-foreground mt-1">Track orders, assign drivers, and monitor dispatch in real-time.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search deliveries..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full sm:w-64 pl-9 pr-4 py-2 bg-card border border-border rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Drivers Panel */}
        <div className="lg:col-span-1 bg-card border border-border rounded-2xl p-5 shadow-sm sticky top-4">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-emerald-500" /> Courier Fleet
          </h3>
          <div className="space-y-3">
            {drivers.map(driver => (
              <div key={driver.id} className="flex flex-col p-2 rounded-lg bg-secondary/30 hover:bg-secondary/60 transition-colors group gap-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{driver.name}</p>
                    <button onClick={() => setSelectedDriverLog(driver)} className="text-muted-foreground hover:text-primary transition-colors" title="View Daily Log">
                      <FileText className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <select
                      value={driver.status}
                      onChange={(e) => updateDriverStatus(driver.id, e.target.value)}
                      className={`text-[10px] font-bold px-2 py-1 rounded-md border-none focus:ring-0 cursor-pointer ${
                          driver.status === 'Available' ? 'bg-emerald-500/10 text-emerald-600' :
                          driver.status === 'On Delivery' ? 'bg-amber-500/10 text-amber-600' :
                          'bg-red-500/10 text-red-600'
                      }`}
                  >
                      <option value="Available">Available</option>
                      <option value="On Delivery">Busy</option>
                      <option value="Offline">Offline</option>
                  </select>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Truck className="w-3 h-3" /> {driver.vehicle} &middot; {driver.phone}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Deliveries Kanban */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div className="bg-secondary/30 rounded-2xl p-4 flex flex-col h-[calc(100vh-140px)] min-h-[500px]">
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2 px-1 pb-2 border-b border-border/50">
              <span className="w-2 h-2 rounded-full bg-red-500"></span> Pending Support
              <span className="ml-auto bg-card text-xs px-2 py-0.5 rounded-full font-mono">{pending.length}</span>
            </h3>
            <div className="flex-1 overflow-y-auto no-scrollbar pr-1 pb-10">
              {pending.map(d => renderDeliveryCard(d, false))}
              {pending.length === 0 && <p className="text-xs text-muted-foreground text-center mt-10">No pending orders</p>}
            </div>
          </div>

          <div className="bg-secondary/30 rounded-2xl p-4 flex flex-col h-[calc(100vh-140px)] min-h-[500px]">
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2 px-1 pb-2 border-b border-border/50">
              <span className="w-2 h-2 rounded-full bg-amber-500 pulse-dot"></span> Dispatched
              <span className="ml-auto bg-card text-xs px-2 py-0.5 rounded-full font-mono">{outForDelivery.length}</span>
            </h3>
            <div className="flex-1 overflow-y-auto no-scrollbar pr-1 pb-10">
              {outForDelivery.map(d => renderDeliveryCard(d, true))}
              {outForDelivery.length === 0 && <p className="text-xs text-muted-foreground text-center mt-10">No active drivers</p>}
            </div>
          </div>

          <div className="bg-secondary/30 rounded-2xl p-4 flex flex-col h-[calc(100vh-140px)] min-h-[500px]">
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2 px-1 pb-2 border-b border-border/50">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Completed
              <span className="ml-auto bg-card text-xs px-2 py-0.5 rounded-full font-mono">{delivered.length}</span>
            </h3>
            <div className="flex-1 overflow-y-auto no-scrollbar pr-1 pb-10">
              {delivered.map(d => renderDeliveryCard(d, false))}
              {delivered.length === 0 && <p className="text-xs text-muted-foreground text-center mt-10">No completed deliveries today</p>}
            </div>
          </div>

        </div>
      </div>

      {/* Driver Log Modal */}
      {selectedDriverLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-card w-full max-w-md rounded-2xl shadow-2xl border border-border overflow-hidden animate-in zoom-in-95">
            <div className="p-4 border-b border-border flex justify-between items-center bg-secondary/30">
              <div>
                <h3 className="text-lg font-bold text-foreground">{selectedDriverLog.name}'s Log</h3>
                <p className="text-[11px] text-muted-foreground">{selectedDriverLog.vehicle} &middot; {selectedDriverLog.phone}</p>
              </div>
              <button onClick={() => setSelectedDriverLog(null)} className="p-2 bg-background hover:bg-secondary text-muted-foreground rounded-full transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 max-h-[60vh] overflow-y-auto no-scrollbar">
              {(() => {
                const todayStr = new Date().toDateString();
                const driverDeliveries = deliveries.filter(d => 
                  d.driverId === selectedDriverLog.id && 
                  new Date(d.date).toDateString() === todayStr
                );
                const completedToday = driverDeliveries.filter(d => d.status === 'Delivered');
                
                return (
                  <div>
                    <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                      <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-lg">
                        {completedToday.length}
                      </div>
                      <div>
                        <p className="font-semibold text-emerald-700 dark:text-emerald-400">Completed Today</p>
                        <p className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80">Total successful deliveries handled by this courier today.</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Today's Routes</h4>
                      {driverDeliveries.length === 0 ? (
                        <p className="text-xs text-center text-muted-foreground py-4">No deliveries assigned today yet.</p>
                      ) : (
                        driverDeliveries.sort((a,b) => new Date(b.date) - new Date(a.date)).map(d => (
                          <div key={d.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-background shadow-sm">
                            <div>
                              <p className="text-sm font-semibold text-foreground">{d.customer}</p>
                              <p className="text-xs text-muted-foreground">{d.orderId} &middot; {new Date(d.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                            </div>
                            <div className={`px-2 py-1 rounded-md text-[10px] font-bold ${
                              d.status === 'Delivered' ? 'bg-emerald-500/10 text-emerald-600' : 
                              d.status === 'Out for Delivery' ? 'bg-amber-500/10 text-amber-600' : 'bg-secondary text-muted-foreground'
                            }`}>
                              {d.status}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedDeliveryDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-card w-full max-w-md rounded-2xl shadow-2xl border border-border overflow-hidden animate-in zoom-in-95">
            <div className="p-4 border-b border-border flex justify-between items-center bg-secondary/30">
              <div>
                <h3 className="text-lg font-bold text-foreground">Order Details</h3>
                <p className="text-[11px] text-muted-foreground">{selectedDeliveryDetails.orderId}</p>
              </div>
              <button onClick={() => setSelectedDeliveryDetails(null)} className="p-2 bg-background hover:bg-secondary text-muted-foreground rounded-full transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 max-h-[70vh] overflow-y-auto no-scrollbar">
              {(() => {
                const invoice = invoices.find(inv => inv.number === selectedDeliveryDetails.orderId);
                const assignedDriver = selectedDeliveryDetails.driverId ? drivers.find(d => d.id === selectedDeliveryDetails.driverId) : null;
                
                return (
                  <div className="space-y-4">
                    <div className="bg-secondary/20 p-3 rounded-xl border border-border space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">Delivery Status</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          selectedDeliveryDetails.status === 'Delivered' ? 'bg-emerald-500/10 text-emerald-600' : 
                          selectedDeliveryDetails.status === 'Out for Delivery' ? 'bg-amber-500/10 text-amber-600' : 'bg-red-500/10 text-red-600'
                        }`}>{selectedDeliveryDetails.status}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">Customer Location</span>
                        <span className="text-sm font-semibold">{selectedDeliveryDetails.customer}</span>
                        <span className="text-xs text-muted-foreground">{selectedDeliveryDetails.address}</span>
                      </div>
                      {assignedDriver && (
                        <div className="flex flex-col pt-2 border-t border-border">
                          <span className="text-xs text-muted-foreground">Assigned Courier</span>
                          <span className="text-sm font-semibold">{assignedDriver.name} ({assignedDriver.vehicle})</span>
                        </div>
                      )}
                    </div>
                    
                    {invoice ? (
                      <div>
                        <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Order Summary</h4>
                        <div className="border border-border rounded-xl overflow-hidden bg-background">
                            <table className="w-full text-left text-sm">
                              <thead className="bg-secondary/50 text-xs text-muted-foreground">
                                <tr>
                                  <th className="px-3 py-2 font-medium">Item</th>
                                  <th className="px-3 py-2 font-medium text-center">Qty</th>
                                  <th className="px-3 py-2 font-medium text-right">Price</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-border">
                                {invoice.items.map((item, idx) => (
                                  <tr key={idx}>
                                    <td className="px-3 py-2 text-foreground truncate max-w-[150px]">{item.name}</td>
                                    <td className="px-3 py-2 text-center text-muted-foreground">{item.qty}</td>
                                    <td className="px-3 py-2 text-right font-medium text-foreground">${item.price.toFixed(2)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            <div className="bg-secondary/30 px-3 py-2 flex justify-between items-center border-t border-border">
                              <span className="font-semibold text-xs text-foreground">Total Paid Amount</span>
                              <span className="font-bold text-primary">${invoice.total.toFixed(2)}</span>
                            </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-4 bg-secondary/10 rounded-xl border border-dashed border-border text-xs text-muted-foreground">
                        Order items detail not available or deleted.
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
