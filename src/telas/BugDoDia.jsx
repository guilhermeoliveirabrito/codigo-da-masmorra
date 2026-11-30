import { useEffect, useState } from 'react';
import { linhaDoBug } from '../caca/bugs';
import { CenaDoBug, FALAS, sortear, useGoblin, useTelaDoBug } from '../caca/CenaDoBug';
import { textoDoDia } from '../compartilhar';
import { conferir } from '../caca/conferir';
import {
  DIAS_NO_CALENDARIO,
  MOEDAS_DO_DIA_PASSADO,
  bugDoDia,
  diaDaSemana,
  moedasDoDia,
  ontemDe,
  sequenciaAtual,
  ultimosDias,
} from '../caca/doDia';
import { Compartilhar } from '../components/Compartilhar';
import { Editor } from '../components/Editor';
import { Resultado } from '../components/Resultado';
import { TextoRico } from '../components/TextoRico';
import { BUGADO, MOEDA } from '../pixel/desenhos';
import { Icone, Sprite } from '../pixel/Sprite';
import { tocar } from '../som';
import { PistaDaLupa, bugsDisponiveis, conceitoDo } from './CacaAosBugs';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

function dataBonita(dia) {
  const [, mes, numero] = dia.split('-').map(Number);
  return `${numero} de ${MESES[mes - 1]}`;
}

const dias = (n) => (n === 1 ? '1 dia seguido' : `${n} dias seguidos`);

const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

// as últimas 4 semanas: hoje e os dias passados, cada um com o seu bug
function Calendario({ dias: lista, hoje, escolhido, feitos, aoEscolher }) {
  return (
    <div className="calendario">
      <div className="calendario__semana" aria-hidden="true">
        {SEMANA.map((letra, i) => (
          <span key={i}>{letra}</span>
        ))}
      </div>
      <div className="calendario__dias" role="group" aria-label="Escolha o dia">
        {Array.from({ length: diaDaSemana(lista[0]) }, (_, i) => (
          <span key={`antes-${i}`} />
        ))}
        {lista.map((dia) => {
          const feito = feitos.includes(dia);
          const classes = [
            'calendario__dia',
            dia === hoje && 'calendario__dia--hoje',
            feito && 'calendario__dia--feito',
            dia === escolhido && 'calendario__dia--escolhido',
          ];
          return (
            <button
              key={dia}
              type="button"
              className={classes.filter(Boolean).join(' ')}
              onClick={() => aoEscolher(dia)}
              aria-pressed={dia === escolhido}
              aria-label={`${dataBonita(dia)}${dia === hoje ? ', hoje' : ''}${feito ? ', consertado' : ''}`}
            >
              {Number(dia.slice(8))}
              {/* no dia 1 aparece o mês, pra virada de mês não confundir */}
              {dia.endsWith('-01') && <small>{MESES[Number(dia.slice(5, 7)) - 1].slice(0, 3)}</small>}
              {feito && <Icone nome="feito" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// o bug do dia é inventado na hora (caca/gerador) e leva um instante pra ficar pronto.
// Se o gerador falhar, vale um dos bugs da caça, escolhido pela data do mesmo jeito
function useBugGerado(dia, modo, fases) {
  const liberadas = fases.join(',');
  const chave = `${dia}|${modo}|${liberadas}`;
  const [pronto, setPronto] = useState({ chave: null, bug: null });

  useEffect(() => {
    let vivo = true;
    const lista = liberadas ? liberadas.split(',') : [];
    const reserva = () => bugDoDia(bugsDisponiveis(lista), dia);
    import('../caca/gerador')
      .then(({ gerarBugDoDia }) => gerarBugDoDia(dia, modo, lista))
      .then((bug) => bug ?? reserva(), reserva)
      .then((bug) => {
        if (vivo) setPronto({ chave: `${dia}|${modo}|${liberadas}`, bug });
      });
    return () => {
      vivo = false;
    };
  }, [dia, modo, liberadas]);

  return pronto.chave === chave ? pronto.bug : null;
}

// hoje muda sozinho à meia-noite. A rodada guarda o dia, o bug e se era o de hoje quando
// começou: quem está no meio de um conserto continua no mesmo bug
export function BugDoDia({ modo, fases, hoje, desafio, aoConsertar, aoVoltar }) {
  const [escolhido, setEscolhido] = useState(hoje);
  const [rodada, setRodada] = useState(null);

  // virou o dia com o calendário aberto no dia de hoje: a escolha anda junto
  const [hojeVisto, setHojeVisto] = useState(hoje);
  if (hojeVisto !== hoje) {
    setHojeVisto(hoje);
    if (escolhido === hojeVisto) setEscolhido(hoje);
  }

  const dia = rodada?.dia ?? escolhido;
  const gerado = useBugGerado(escolhido, modo, fases);
  const bug = rodada?.bug ?? gerado;
  const deHoje = rodada ? rodada.deHoje : escolhido === hoje;
  const jaFeito = deHoje ? desafio.dia === dia : desafio.feitos.includes(dia);
  const proxima = desafio.dia === ontemDe(dia) ? desafio.sequencia + 1 : 1;
  const calendario = ultimosDias(hoje, DIAS_NO_CALENDARIO);
  const faltando = calendario.filter((cada) => !desafio.feitos.includes(cada)).length;
  const [etapa, setEtapa] = useState('comeco'); // comeco, jogando, fim
  const [codigo, setCodigo] = useState('');
  const [resultado, setResultado] = useState(null);
  const [rodando, setRodando] = useState(false);
  const [premio, setPremio] = useState(null);
  const [lupa, setLupa] = useState(false);
  const [goblin, falar] = useGoblin('Hoje eu caprichei nesse aqui. Duvido!');
  const [tela, mostrarNaCena] = useTelaDoBug(modo);

  useEffect(() => {
    if (bug) mostrarNaCena(bug.codigo[modo], bug);
  }, [bug, modo, mostrarNaCena]);

  function comecar() {
    if (!bug) return;
    const nova = { dia: escolhido, bug, deHoje: escolhido === hoje };
    setRodada(nova);
    setCodigo(nova.bug.codigo[modo]);
    setResultado(null);
    setLupa(false);
    setEtapa('jogando');
    mostrarNaCena(nova.bug.codigo[modo], nova.bug);
    if (!nova.deHoje) falar('Esse é velho, mas continua quebrado!');
    tocar('porta');
  }

  function outroDia() {
    setRodada(null);
    setResultado(null);
    setEtapa('comeco');
  }

  // aqui não tem pontos, então a lupa sai de graça
  function usarLupa() {
    if (lupa || etapa !== 'jogando') return;
    setLupa(true);
    falar(sortear(FALAS.lupa));
    tocar('lupa');
  }

  const linhaDaLupa = lupa && bug ? linhaDoBug(bug, modo, codigo) : 0;

  async function consertar() {
    if (rodando || etapa !== 'jogando') return;
    setRodando(true);
    tocar('rodar');
    const veredito = await conferir(bug, codigo, modo);
    setRodando(false);
    mostrarNaCena(codigo, bug);
    setResultado({ ...veredito, id: Date.now() });
    if (veredito.tipo !== 'ok') {
      tocar(veredito.tipo === 'quase' ? 'quase' : 'erro');
      falar(sortear(FALAS.erro));
      return;
    }
    // treino num dia que já foi feito não paga de novo
    setPremio(jaFeito ? null : aoConsertar(dia, deHoje));
    falar('Hmpf. Amanhã eu quebro outro!', true);
    tocar('fanfarra');
    setEtapa('fim');
  }

  return (
    <main className="caca caca--do-dia" data-bug={bug?.id ?? ''}>
      <header className="caca__topo">
        <button type="button" className="botao botao--pedra" onClick={aoVoltar} aria-label="Voltar ao menu">
          <Icone nome="menu" />
          <span className="so-tela-grande">Menu</span>
        </button>
        <h1>Bug do dia</h1>
        <div className="caca__placar">
          <span className="caca__dia">{dataBonita(dia)}</span>
          <span className="caca__sequencia" aria-label={dias(sequenciaAtual(desafio, hoje))}>
            <Icone nome="chama" />
            {sequenciaAtual(desafio, hoje)}
          </span>
        </div>
      </header>

      <section className="caca__mundo" aria-label="Cena">
        <CenaDoBug modo={modo} tela={tela} goblin={goblin} />
        <p className="caca__missao">
          {bug ? (
            <>
              <span className="etiqueta">{conceitoDo(bug)}</span>
              <TextoRico texto={bug.missao} como="span" />
            </>
          ) : (
            'O goblin está escolhendo o que quebrar...'
          )}
        </p>
      </section>

      <section className="caca__codigo" aria-label="Código">
        <div className="jogo__barra">
          <span className="jogo__arquivo">{bug?.arquivo ?? '...'}</span>
          <div className="jogo__botoes">
            <button
              type="button"
              className="botao botao--pedra"
              onClick={usarLupa}
              disabled={lupa || rodando || etapa !== 'jogando'}
              aria-label="Lupa"
              title="Mostra a linha do bug"
              data-som="nenhum"
            >
              <Icone nome="lupa" className="icone--lupa" />
              <span className="so-tela-grande">Lupa</span>
            </button>
            <button
              type="button"
              className="botao botao--fogo"
              onClick={consertar}
              disabled={rodando || etapa !== 'jogando'}
              data-som="nenhum"
            >
              <Icone nome="rodar" />
              Consertar
            </button>
          </div>
        </div>
        <Editor
          valor={rodada ? codigo : (bug?.codigo[modo] ?? '')}
          aoMudar={setCodigo}
          aoRodar={consertar}
          linhaMarcada={linhaDaLupa}
        />
        {lupa && bug && <PistaDaLupa linha={linhaDaLupa} pista={bug.pista} />}
        {resultado ? (
          <Resultado key={resultado.id} resultado={resultado} />
        ) : (
          <p className="caca__ajuda">
            Sem relógio e sem pressa: ache o que o goblin quebrou e aperte Consertar. Se travar, a lupa mostra a linha.
          </p>
        )}
      </section>

      {etapa === 'comeco' && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Bug do dia">
          <div className="janela caca__janela">
            <Sprite desenho={BUGADO} className="caca__retrato" />
            <h2>Bug do dia</h2>
            <Calendario
              dias={calendario}
              hoje={hoje}
              escolhido={escolhido}
              feitos={desafio.feitos}
              aoEscolher={setEscolhido}
            />
            {!deHoje ? (
              <p>
                {jaFeito ? (
                  <>Você já consertou o bug de {dataBonita(dia)}. Dá pra treinar de novo.</>
                ) : (
                  <>
                    Bug de {dataBonita(dia)}. Dia passado não conta na sequência, mas o primeiro conserto vale{' '}
                    <strong>{MOEDAS_DO_DIA_PASSADO} moedas</strong>.
                  </>
                )}
              </p>
            ) : jaFeito ? (
              <>
                <p>Você já consertou o bug de hoje. Amanhã o goblin quebra outro!</p>
                <p className="caca__chama">
                  <Icone nome="chama" />
                  {dias(desafio.sequencia)}
                </p>
              </>
            ) : (
              <>
                <p>
                  Todo dia o goblin esconde um bug novo. Consertar vale <strong>{moedasDoDia(proxima)} moedas</strong> e
                  conta na sua sequência de dias seguidos (cada dia a mais vale mais, até 50).
                </p>
                <p className="caca__chama">
                  <Icone nome="chama" />
                  {proxima > 1 ? `Consertando hoje: ${dias(proxima)}` : 'Comece uma sequência hoje'}
                </p>
              </>
            )}
            <div className="vitoria__botoes">
              <button
                type="button"
                className="botao botao--fogo"
                onClick={comecar}
                disabled={!bug}
                autoFocus
                data-som="nenhum"
              >
                {!bug ? 'Preparando...' : jaFeito ? 'Treinar de novo' : 'Começar'}
              </button>
              <button type="button" className="botao botao--pedra" onClick={aoVoltar}>
                Voltar
              </button>
            </div>
          </div>
        </div>
      )}

      {etapa === 'fim' && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Bug do dia consertado">
          <div className="janela caca__janela">
            <Sprite desenho={BUGADO} className="caca__retrato" />
            <h2>Consertado!</h2>
            {premio?.passado ? (
              <>
                <p>O bug de {dataBonita(dia)} está consertado. Dia passado não conta na sequência.</p>
                <p className="vitoria__moedas caca__moedas">
                  <Sprite desenho={MOEDA} />+{premio.moedas}
                  <small>moedas</small>
                </p>
              </>
            ) : premio ? (
              <>
                <p className="caca__chama caca__chama--grande">
                  <Icone nome="chama" />
                  {dias(premio.sequencia)}
                </p>
                <p className="vitoria__moedas caca__moedas">
                  <Sprite desenho={MOEDA} />+{premio.moedas}
                  <small>moedas</small>
                </p>
              </>
            ) : (
              <p>
                {deHoje ? 'Treino feito. O prêmio de hoje você já tinha pegado.' : 'Treino feito. Esse dia você já tinha consertado.'}
              </p>
            )}
            <p>
              {faltando > 0
                ? `Ainda ${faltando === 1 ? 'tem 1 dia' : `tem ${faltando} dias`} no calendário esperando conserto.`
                : 'Calendário completo! Volte amanhã pra outro bug.'}
            </p>
            <div className="vitoria__botoes">
              <button type="button" className="botao botao--fogo" onClick={aoVoltar} autoFocus>
                Menu
              </button>
              <button type="button" className="botao botao--pedra" onClick={outroDia}>
                Outro dia
              </button>
              <Compartilhar texto={textoDoDia(dia, deHoje ? (premio?.sequencia ?? desafio.sequencia) : 0)} />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
