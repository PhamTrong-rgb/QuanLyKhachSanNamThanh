"use server";
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getDBData() {
  try {
    const dbRooms = await prisma.rooms.findMany();
    const dbCustomers = await prisma.customers.findMany();
    const dbStaff = await prisma.staff.findMany();
    const dbBookings = await prisma.bookings.findMany();
    const dbTransactions = await prisma.transactions.findMany();

    // Ánh xạ dữ liệu từ DB sang format của Frontend
    const mappedRooms = dbRooms.map(r => ({
      id: r.id,
      type: r.type || "Tiêu chuẩn",
      status: r.status || "Sẵn sàng",
      price: r.price ? r.price.toString() : "0",
      maxGuests: 2, // Default vì DB không có
      view: r.image || "Không có", 
    }));

    const mappedGuests = dbCustomers.map(c => ({
      id: c.id,
      fullName: c.fullName || "",
      phonenumber: c.phonenumber || "",
      email: c.email || "",
      idCard: c.idCard || ""
    }));

    const mappedEmployees = dbStaff.map(s => ({
      id: s.id,
      name: s.name || "",
      role: s.role || "",
      department: "Chung", // DB không có
      phone: "",
      email: "",
      status: "active",
      avatar: s.avatar || ""
    }));

    const mappedBookings = dbBookings.map(b => ({
      id: b.id,
      guest: b.customerName || "",
      phone: "",
      room: b.roomId?.toString() || "",
      checkIn: b.checkIn ? b.checkIn.toISOString() : "",
      checkOut: b.checkOut ? b.checkOut.toISOString() : "",
      status: "Chưa xử lý",
      description: "",
    }));

    const mappedTransactions = dbTransactions.map(t => ({
      id: t.id.toString(),
      type: t.type || "income",
      description: t.description || "",
      amount: t.amount ? Number(t.amount) : 0,
      date: t.createdAt ? t.createdAt.toLocaleDateString('vi-VN') : "",
      time: t.createdAt ? t.createdAt.toLocaleTimeString('vi-VN') : "",
      status: "completed",
      paymentMethod: "Cash",
      user: "",
      note: ""
    }));

    return {
      rooms: mappedRooms,
      guests: mappedGuests,
      employees: mappedEmployees,
      bookings: mappedBookings,
      transactions: mappedTransactions,
      invoices: [],
      requests: []
    };
  } catch (error) {
    console.error("Lỗi khi lấy dữ liệu từ Prisma:", error);
    return { rooms: [], guests: [], employees: [], bookings: [], transactions: [], invoices: [], requests: [] };
  }
}

export async function saveDBData(newData: any) {
  // TODO: Tương lai sẽ cần viết hàm map ngược từ Frontend về DB để save
  console.log("saveDBData chưa được implement với SQL Server");
  return true;
}

export async function savePartialData(key: string, value: any) {
  // TODO: Tương lai sẽ cần update từng bảng tương ứng
  console.log("savePartialData chưa được implement với SQL Server");
  return true;
}

export async function modifyDBData(modelName: string, action: 'add' | 'update' | 'delete', data: any) {
  try {
    switch (modelName) {
      case 'rooms':
        if (action === 'add') {
          await prisma.rooms.create({
            data: {
              id: data.id,
              roomNumber: parseInt(data.id.replace(/\D/g, '')) || Math.floor(Math.random() * 1000), 
              type: data.type,
              price: parseFloat(data.price) || 0,
              status: data.status,
              image: data.view || "",
            }
          });
        } else if (action === 'update') {
          await prisma.rooms.update({
            where: { id: data.id },
            data: {
              type: data.type,
              price: parseFloat(data.price) || 0,
              status: data.status,
              image: data.view || "",
            }
          });
        } else if (action === 'delete') {
          await prisma.rooms.delete({ where: { id: data } });
        }
        break;
      case 'guests':
        if (action === 'add') {
          await prisma.customers.create({
            data: {
              id: data.id,
              fullName: data.fullName,
              phonenumber: data.phonenumber,
              email: data.email,
              idCard: data.idCard
            }
          });
        } else if (action === 'update') {
          await prisma.customers.update({
            where: { id: data.id },
            data: {
              fullName: data.fullName,
              phonenumber: data.phonenumber,
              email: data.email,
              idCard: data.idCard
            }
          });
        } else if (action === 'delete') {
          await prisma.customers.delete({ where: { id: data } });
        }
        break;
      case 'employees':
        if (action === 'add') {
          await prisma.staff.create({
            data: {
              id: data.id,
              name: data.name,
              role: data.role,
              avatar: data.avatar
            }
          });
        } else if (action === 'update') {
          await prisma.staff.update({
            where: { id: data.id },
            data: {
              name: data.name,
              role: data.role,
              avatar: data.avatar
            }
          });
        } else if (action === 'delete') {
          await prisma.staff.delete({ where: { id: data } });
        }
        break;
      case 'bookings':
        if (action === 'add') {
          await prisma.bookings.create({
            data: {
              id: data.id,
              roomId: parseInt(data.room) || null,
              customerName: data.guest,
              checkIn: data.checkIn ? new Date(data.checkIn) : null,
              checkOut: data.checkOut ? new Date(data.checkOut) : null,
            }
          });
        } else if (action === 'update') {
          await prisma.bookings.update({
            where: { id: data.id },
            data: {
              roomId: parseInt(data.room) || null,
              customerName: data.guest,
              checkIn: data.checkIn ? new Date(data.checkIn) : null,
              checkOut: data.checkOut ? new Date(data.checkOut) : null,
            }
          });
        } else if (action === 'delete') {
          await prisma.bookings.delete({ where: { id: data } });
        }
        break;
      case 'transactions':
        if (action === 'add') {
          await prisma.transactions.create({
            data: {
              type: data.type,
              amount: parseFloat(data.amount) || 0,
              description: data.description,
            }
          });
        } else if (action === 'update') {
          await prisma.transactions.update({
            where: { id: parseInt(data.id) },
            data: {
              type: data.type,
              amount: parseFloat(data.amount) || 0,
              description: data.description,
            }
          });
        } else if (action === 'delete') {
          await prisma.transactions.delete({ where: { id: parseInt(data) } });
        }
        break;
    }
    return { success: true };
  } catch (error) {
    console.error(`Lỗi khi ${action} dữ liệu ${modelName}:`, error);
    return { success: false, error: String(error) };
  }
}
