import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { UserRole } from '../../shared/models/user-role';

interface FaqItem {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-help',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './help.html',
})
export class Help {
  private readonly authService = inject(AuthService);

  isCustomer = computed(
    () => this.authService.currentUser()?.userRole === UserRole.CUSTOMER
  );

  openFaqIndex = signal<number | null>(0);

  steps = [
    {
      number: '1',
      icon: 'fa-solid fa-shirt',
      title: 'Escolha suas peças',
      description:
        'Explore o catálogo e adicione ao carrinho as roupas que gostar. Como é um bazar, cada item é uma peça única.',
    },
    {
      number: '2',
      icon: 'fa-solid fa-bookmark',
      title: 'Faça sua reserva',
      description:
        'Ao finalizar o pedido no carrinho, as peças selecionadas ficam reservadas exclusivamente para você.',
    },
    {
      number: '3',
      icon: 'fa-regular fa-clock',
      title: 'Retire em até 7 dias',
      description:
        'Você tem até 7 dias corridos para ir até a igreja retirar seu pedido. Passado esse prazo, a reserva expira.',
    },
    {
      number: '4',
      icon: 'fa-solid fa-hand-holding-dollar',
      title: 'Pague na retirada',
      description:
        'Nenhum valor é cobrado pelo aplicativo. Você confere as peças e realiza o pagamento diretamente no local.',
    },
  ];

  paymentMethods = [
    { label: 'Dinheiro', icon: 'fa-solid fa-money-bill-wave' },
    { label: 'Cartão de débito', icon: 'fa-regular fa-credit-card' },
    { label: 'Cartão de crédito', icon: 'fa-solid fa-credit-card' },
    { label: 'PIX', icon: 'fa-solid fa-qrcode' },
  ];

  faqs: FaqItem[] = [
    {
      question: 'O aplicativo realiza entregas ou cobranças online?',
      answer:
        'Não. O Renova Bazar funciona exclusivamente como um sistema de reserva online. Tanto o pagamento quanto a entrega das peças acontecem presencialmente na igreja.',
    },
    {
      question: 'Por que cada produto tem apenas 1 unidade disponível?',
      answer:
        'Por se tratar de um bazar beneficente, cada roupa cadastrada é uma peça única. Assim que você conclui uma reserva, ela fica indisponível para outros usuários.',
    },
    {
      question: 'O que acontece se eu não retirar meu pedido em 7 dias?',
      answer:
        'Caso a retirada não seja realizada dentro do prazo de 7 dias corridos, a reserva é cancelada pela equipe e todas as peças voltam a ficar disponíveis no catálogo para outras pessoas.',
    },
    {
      question: 'Posso desistir de alguma peça na hora da retirada?',
      answer:
        'Sim. Como o pagamento é feito somente no momento da retirada presencial, você pode conferir as roupas no local antes de concluir o pagamento.',
    },
    {
      question: 'Meu carrinho fica salvo se eu sair da conta?',
      answer:
        'Sim, os itens adicionados ficam salvos na sua conta. Porém, colocar uma peça no carrinho ainda não garante a reserva — ela só é reservada após finalizar o pedido.',
    },
  ];

  toggleFaq(index: number): void {
    this.openFaqIndex.update((current) => (current === index ? null : index));
  }
}