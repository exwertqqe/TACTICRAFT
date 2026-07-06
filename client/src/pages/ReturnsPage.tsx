import React from 'react';
import { RefreshCw, AlertCircle, CheckCircle, Truck } from 'lucide-react';

const ReturnsPage: React.FC = () => {
  return (
    <div className="container" style={{ padding: '40px 0', maxWidth: '900px' }}>
      <div style={{ textAlign: 'center', marginBottom: '50px' }}>
        <h1 style={{ fontSize: '2.5rem', color: 'var(--color-primary)', marginBottom: '15px' }}>
          Обмін та повернення
        </h1>
        <div style={{ width: '60px', height: '4px', backgroundColor: 'var(--color-accent)', margin: '0 auto' }}></div>
      </div>

      <div style={{ marginBottom: '40px', backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' }}>
        <p style={{ fontSize: '1.1rem', lineHeight: '1.8', marginBottom: '30px', color: 'var(--color-text-main)' }}>
          Інтернет-магазин <strong>tacticraft.com</strong> здійснює повернення та обмін товарів згідно із Законом «Про захист прав споживачів».
        </p>

        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '1.6rem', marginBottom: '20px', color: 'var(--color-primary)', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
            Терміни повернення та обміну
          </h2>
          <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', alignItems: 'flex-start' }}>
             <RefreshCw style={{ minWidth: '24px', color: 'var(--color-primary)', marginTop: '5px' }} />
             <p style={{ lineHeight: '1.6', color: 'var(--color-text-secondary)' }}>
               Згідно зі статтею 9 Закону «Про захист прав споживачів», придбаний товар можна обміняти або повернути протягом <strong>14 днів</strong>, не враховуючи день покупки.
             </p>
          </div>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', backgroundColor: '#fff3cd', padding: '15px', borderRadius: '8px', border: '1px solid #ffeeba' }}>
             <AlertCircle style={{ minWidth: '24px', color: '#856404', marginTop: '5px' }} />
             <p style={{ lineHeight: '1.6', color: '#856404', margin: 0 }}>
               Згідно із Законом «Про захист прав споживачів», компанія може відмовити споживачу в обміні та поверненні товарів, якщо вони відносяться до категорій, зазначених у чинному Переліку непродовольчих товарів належної якості, що не підлягають поверненню та обміну.
             </p>
          </div>
        </div>

        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '1.6rem', marginBottom: '20px', color: 'var(--color-primary)', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
            Умови повернення
          </h2>
          
          <div style={{ marginBottom: '25px' }}>
             <h3 style={{ fontSize: '1.2rem', marginBottom: '10px', fontWeight: 'bold' }}>Для товарів без дефектів:</h3>
             <p style={{ marginBottom: '10px', color: 'var(--color-text-secondary)' }}>
               Протягом 14 днів після отримання товару покупець має право на повернення або обмін придбаного на нашому сайті товару за умови, що:
             </p>
             <ul style={{ listStyle: 'none', paddingLeft: '0' }}>
               {['товар не був у використанні і не має слідів носіння (подряпини, сколи, потертості тощо);', 'товар повністю укомплектований і збережена фабрична упаковка;', 'збережені всі ярлики та заводське маркування;', 'товар зберігає товарний вигляд і свої споживчі властивості.'].map((item, index) => (
                 <li key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', color: 'var(--color-text-secondary)' }}>
                   <CheckCircle size={16} style={{ marginRight: '10px', color: 'var(--color-primary)' }} /> {item}
                 </li>
               ))}
             </ul>
             <p style={{ marginTop: '10px', fontWeight: 'bold', color: 'var(--color-text-main)' }}>
               Вартість зворотної доставки в таких випадках оплачується продавцем.
             </p>
          </div>

          <div>
             <h3 style={{ fontSize: '1.2rem', marginBottom: '10px', fontWeight: 'bold' }}>Для товарів з дефектами:</h3>
             <p style={{ marginBottom: '10px', color: 'var(--color-text-secondary)' }}>
               Протягом 14 днів після отримання товару покупець має право на повернення або обмін придбаного на нашому сайті товару, якщо під час використання товару були виявлені заводські дефекти або несправності.
             </p>
             <p style={{ fontWeight: 'bold', color: 'var(--color-text-main)' }}>
               Вартість зворотної доставки в таких випадках оплачується продавцем.
             </p>
          </div>
        </div>

        <div style={{ marginBottom: '40px', backgroundColor: '#f9f9f9', padding: '25px', borderRadius: '8px' }}>
           <h2 style={{ fontSize: '1.6rem', marginBottom: '20px', color: 'var(--color-primary)', borderBottom: '1px solid #e0e0e0', paddingBottom: '10px' }}>
             Процедура повернення/обміну товару
           </h2>
           
           <ol style={{ paddingLeft: '20px', color: 'var(--color-text-secondary)', lineHeight: '1.8' }}>
             <li style={{ marginBottom: '15px' }}>
               Напишіть нам на електронну адресу <a href="mailto:tacticraft@gmail.com" style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>tacticraft@gmail.com</a> та повідомте про намір повернути товар.
             </li>
             <li style={{ marginBottom: '15px' }}>
               Відправте нам товар перевізником <strong>Нова Пошта</strong>.
               <div style={{ marginTop: '10px', padding: '15px', backgroundColor: 'white', borderRadius: '8px', border: '1px solid #eee' }}>
                 <p style={{ fontWeight: 'bold', marginBottom: '5px', display: 'flex', alignItems: 'center' }}>
                   <Truck size={18} style={{ marginRight: '8px' }} /> Дані для відправлення:
                 </p>
                 <p style={{ margin: 0 }}>Відділення Нової Пошти №2, м. Луцьк</p>
                 <p style={{ margin: 0 }}>Одержувач: ФОП Гнатюк Артем</p>
               </div>
             </li>
             <li>
               Повідомте на електронну пошту <a href="mailto:tacticraft@gmail.com" style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>tacticraft@gmail.com</a>:
               <ul style={{ listStyle: 'disc', paddingLeft: '20px', marginTop: '5px' }}>
                 <li>№ декларації надісланої посилки;</li>
                 <li>№ банківської картки для повернення коштів;</li>
                 <li>модель товару, на який бажаєте здійснити обмін.</li>
               </ul>
             </li>
           </ol>
        </div>

        <div>
           <h2 style={{ fontSize: '1.6rem', marginBottom: '20px', color: 'var(--color-primary)', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
             Терміни та умови повернення коштів
           </h2>
           <p style={{ lineHeight: '1.8', color: 'var(--color-text-secondary)', marginBottom: '15px' }}>
             Провести повернення грошових коштів ми зможемо протягом <strong>1-2 робочих днів</strong> і не пізніше 14-ти робочих днів з моменту отримання товару до нас на склад.
           </p>
           <p style={{ lineHeight: '1.8', color: 'var(--color-text-secondary)' }}>
             Повернення коштів здійснюється онлайн переказом на банківську картку або розрахунковий рахунок клієнта через платіжну систему.
           </p>
        </div>

      </div>
    </div>
  );
};

export default ReturnsPage;
