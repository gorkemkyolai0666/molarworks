import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const demoEmail = 'demo@dislaboratuvar.com.tr';

  const existingUser = await prisma.user.findUnique({ where: { email: demoEmail } });
  if (existingUser) {
    console.log('Demo kullanıcı zaten mevcut.');
    return;
  }

  const lab = await prisma.laboratory.create({
    data: {
      name: 'Anadolu Dental Laboratuvarı',
      address: 'Bağdat Caddesi No: 215, Kadıköy',
      city: 'İstanbul',
      phone: '0216 345 67 89',
      email: 'info@anadoludental.com.tr',
      taxId: '1234567890',
    },
  });

  const passwordHash = await bcrypt.hash('demo123456', 12);

  await prisma.user.create({
    data: {
      email: demoEmail,
      passwordHash,
      firstName: 'Emre',
      lastName: 'Kılıç',
      role: 'admin',
      specialty: 'Laboratuvar Müdürü',
      laboratoryId: lab.id,
    },
  });

  await prisma.user.create({
    data: {
      email: 'teknisyen@anadoludental.com.tr',
      passwordHash: await bcrypt.hash('demo123456', 12),
      firstName: 'Zeynep',
      lastName: 'Demir',
      role: 'technician',
      specialty: 'Porselen Teknisyeni',
      laboratoryId: lab.id,
    },
  });

  const dentist1 = await prisma.dentist.create({
    data: {
      fullName: 'Dr. Ahmet Yıldırım',
      clinicName: 'Yıldırım Diş Kliniği',
      phone: '0532 444 55 66',
      email: 'ahmet@yildirimklinik.com',
      address: 'Ataşehir, İstanbul',
      city: 'İstanbul',
      notes: 'Ağırlıklı zirkonyum kron siparişi verir',
      laboratoryId: lab.id,
    },
  });

  const dentist2 = await prisma.dentist.create({
    data: {
      fullName: 'Dr. Ayşe Çelik',
      clinicName: 'Çelik Ağız ve Diş Sağlığı',
      phone: '0544 333 22 11',
      email: 'ayse@celikdis.com',
      address: 'Maltepe, İstanbul',
      city: 'İstanbul',
      notes: 'İmplant üstü protezlerde uzmanlaşmış',
      laboratoryId: lab.id,
    },
  });

  const dentist3 = await prisma.dentist.create({
    data: {
      fullName: 'Dr. Mehmet Arslan',
      clinicName: 'Arslan Dental Center',
      phone: '0555 666 77 88',
      email: 'mehmet@arslandental.com',
      address: 'Üsküdar, İstanbul',
      city: 'İstanbul',
      laboratoryId: lab.id,
    },
  });

  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'MW-2026-001',
      prostheticType: 'crown',
      toothNumbers: '14, 15',
      shade: 'A2',
      status: 'porcelain',
      priority: 'normal',
      patientName: 'Fatma K.',
      dueDate: new Date('2026-06-28'),
      price: 4500,
      dentistId: dentist1.id,
      laboratoryId: lab.id,
    },
  });

  await prisma.productionStage.createMany({
    data: [
      { stageName: 'Ölçü Alımı', status: 'completed', startedAt: new Date('2026-06-18'), completedAt: new Date('2026-06-18'), technicianName: 'Zeynep Demir', orderId: order1.id },
      { stageName: 'Model Döküm', status: 'completed', startedAt: new Date('2026-06-19'), completedAt: new Date('2026-06-19'), technicianName: 'Zeynep Demir', orderId: order1.id },
      { stageName: 'Altyapı Döküm', status: 'completed', startedAt: new Date('2026-06-20'), completedAt: new Date('2026-06-20'), technicianName: 'Emre Kılıç', orderId: order1.id },
      { stageName: 'Porselen Kaplama', status: 'in_progress', startedAt: new Date('2026-06-21'), technicianName: 'Zeynep Demir', orderId: order1.id },
      { stageName: 'Cilalama', status: 'pending', orderId: order1.id },
      { stageName: 'Kalite Kontrol', status: 'pending', orderId: order1.id },
    ],
  });

  const order2 = await prisma.order.create({
    data: {
      orderNumber: 'MW-2026-002',
      prostheticType: 'bridge',
      toothNumbers: '21, 22, 23',
      shade: 'B1',
      status: 'modeling',
      priority: 'high',
      patientName: 'Ali Y.',
      dueDate: new Date('2026-06-30'),
      price: 7200,
      dentistId: dentist2.id,
      laboratoryId: lab.id,
    },
  });

  await prisma.productionStage.createMany({
    data: [
      { stageName: 'Ölçü Alımı', status: 'completed', startedAt: new Date('2026-06-20'), completedAt: new Date('2026-06-20'), technicianName: 'Zeynep Demir', orderId: order2.id },
      { stageName: 'Model Döküm', status: 'in_progress', startedAt: new Date('2026-06-21'), technicianName: 'Zeynep Demir', orderId: order2.id },
      { stageName: 'Altyapı Döküm', status: 'pending', orderId: order2.id },
      { stageName: 'Porselen Kaplama', status: 'pending', orderId: order2.id },
      { stageName: 'Cilalama', status: 'pending', orderId: order2.id },
      { stageName: 'Kalite Kontrol', status: 'pending', orderId: order2.id },
    ],
  });

  const order3 = await prisma.order.create({
    data: {
      orderNumber: 'MW-2026-003',
      prostheticType: 'implant',
      toothNumbers: '36',
      shade: 'A3',
      status: 'received',
      priority: 'urgent',
      patientName: 'Hasan B.',
      dueDate: new Date('2026-06-25'),
      price: 8500,
      dentistId: dentist2.id,
      laboratoryId: lab.id,
    },
  });

  await prisma.productionStage.createMany({
    data: [
      { stageName: 'Ölçü Alımı', status: 'pending', orderId: order3.id },
      { stageName: 'Model Döküm', status: 'pending', orderId: order3.id },
      { stageName: 'Altyapı Döküm', status: 'pending', orderId: order3.id },
      { stageName: 'Porselen Kaplama', status: 'pending', orderId: order3.id },
      { stageName: 'Cilalama', status: 'pending', orderId: order3.id },
      { stageName: 'Kalite Kontrol', status: 'pending', orderId: order3.id },
    ],
  });

  await prisma.order.create({
    data: {
      orderNumber: 'MW-2026-004',
      prostheticType: 'veneer',
      toothNumbers: '11, 12, 21, 22',
      shade: 'BL1',
      status: 'quality_check',
      priority: 'normal',
      patientName: 'Zehra T.',
      dueDate: new Date('2026-06-23'),
      price: 12000,
      dentistId: dentist3.id,
      laboratoryId: lab.id,
    },
  });

  await prisma.order.create({
    data: {
      orderNumber: 'MW-2026-005',
      prostheticType: 'denture',
      toothNumbers: 'Tam alt çene',
      shade: 'A2',
      status: 'ready',
      priority: 'low',
      patientName: 'Mustafa G.',
      dueDate: new Date('2026-06-22'),
      price: 5500,
      dentistId: dentist1.id,
      laboratoryId: lab.id,
    },
  });

  const mat1 = await prisma.material.create({
    data: {
      name: 'IPS e.max Porselen',
      category: 'ceramic',
      unit: 'gram',
      currentStock: 450,
      minStock: 100,
      unitPrice: 12.5,
      supplier: 'Ivoclar Vivadent',
      lotNumber: 'EMX-2026-A1',
      expiresAt: new Date('2027-12-31'),
      laboratoryId: lab.id,
    },
  });

  await prisma.material.create({
    data: {
      name: 'Krom-Kobalt Alaşım',
      category: 'metal_alloy',
      unit: 'gram',
      currentStock: 320,
      minStock: 50,
      unitPrice: 8.75,
      supplier: 'Bego GmbH',
      lotNumber: 'CRC-2026-B3',
      laboratoryId: lab.id,
    },
  });

  await prisma.material.create({
    data: {
      name: 'PMMA Akrilik Disk',
      category: 'acrylic',
      unit: 'adet',
      currentStock: 15,
      minStock: 5,
      unitPrice: 350,
      supplier: 'Dental Direkt',
      lotNumber: 'PMA-2026-D1',
      laboratoryId: lab.id,
    },
  });

  await prisma.material.create({
    data: {
      name: 'Zirkonyum Disk 98mm',
      category: 'ceramic',
      unit: 'adet',
      currentStock: 8,
      minStock: 3,
      unitPrice: 850,
      supplier: 'Amann Girrbach',
      lotNumber: 'ZRK-2026-E2',
      laboratoryId: lab.id,
    },
  });

  await prisma.material.create({
    data: {
      name: 'Hassas Ölçü Silikon',
      category: 'impression',
      unit: 'ml',
      currentStock: 2500,
      minStock: 500,
      unitPrice: 0.85,
      supplier: 'Zhermack',
      lotNumber: 'SIL-2026-F1',
      expiresAt: new Date('2027-06-30'),
      laboratoryId: lab.id,
    },
  });

  await prisma.materialUsage.create({
    data: {
      quantity: 25,
      orderId: order1.id,
      materialId: mat1.id,
    },
  });

  const invoice1 = await prisma.invoice.create({
    data: {
      invoiceNumber: 'FTR-2026-001',
      status: 'sent',
      issueDate: new Date('2026-06-15'),
      dueDate: new Date('2026-07-15'),
      subtotal: 16500,
      taxRate: 20,
      taxAmount: 3300,
      total: 19800,
      dentistId: dentist1.id,
      laboratoryId: lab.id,
    },
  });

  await prisma.invoiceItem.createMany({
    data: [
      { description: 'Zirkonyum Kron (14, 15)', quantity: 2, unitPrice: 2250, total: 4500, invoiceId: invoice1.id, orderId: order1.id },
      { description: 'Tam Alt Çene Protez', quantity: 1, unitPrice: 5500, total: 5500, invoiceId: invoice1.id },
      { description: 'Geçici Protez Çalışması', quantity: 1, unitPrice: 6500, total: 6500, invoiceId: invoice1.id },
    ],
  });

  await prisma.invoice.create({
    data: {
      invoiceNumber: 'FTR-2026-002',
      status: 'draft',
      issueDate: new Date('2026-06-20'),
      dueDate: new Date('2026-07-20'),
      subtotal: 15700,
      taxRate: 20,
      taxAmount: 3140,
      total: 18840,
      dentistId: dentist2.id,
      laboratoryId: lab.id,
    },
  });

  console.log('MolarWorks demo verisi oluşturuldu.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
