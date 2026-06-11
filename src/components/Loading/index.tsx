import "./style.sass";

type LoadingProps = {
	isEnd: boolean;
};

const Loading = ({ isEnd }: LoadingProps) => {
	return (
		<div className={`loading ${isEnd ? "end" : ""}`}>
			<div className={`gooey ${isEnd ? "end" : ""}`}></div>
		</div>
	);
};

export default Loading;
